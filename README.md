# Simulador do Macho 3D — Horta no Quintal do Alyffer

Jogo 3D em Three.js ambientado em Pau Arcado, Terminal Urbano de Campo Limpo Paulista (Ônibus 402 e Linha 7-Rubi) e campus da ETECAMP.

## Como executar localmente

O projeto funciona diretamente em qualquer servidor estático (inclusive GitHub Pages) ou abrindo `index.html` no navegador, sem precisar de build obrigatório:

```bash
# Opção 1: Python
python3 -m http.server 8080

# Opção 2: Node.js
npm run dev
```

Depois acesse `http://localhost:8080`.

## Estrutura do projeto

```text
alyffer-3d-game/
├── index.html               # Entrada principal (CSS/JS modulares + imagens WebP)
├── assets/
│   ├── profile.webp         # Avatar otimizado (WebP)
│   └── profile.jpg          # Fallback otimizado (JPEG progressivo)
├── styles/
│   ├── base.css             # Variáveis :root, reset e tipografia
│   ├── hud.css              # HUD principal, barras, toasts e prompts
│   ├── modals.css           # Overlays, lojas, calendário, sono e morte
│   ├── responsive.css       # Controles touch e layout mobile
│   └── phone.css            # Celular do Macho e popups 3D
├── src/
│   ├── core/                # dom.js, audio.js, engine.js, loop.js
│   ├── data/                # config.js (culturas, receitas, enxadas, 402)
│   ├── world/               # countryside.js, house.js, terminal.js, etec.js
│   ├── entities/            # player.js, farm.js
│   ├── systems/             # state.js, gameplay.js
│   ├── ui/                  # modals.js, phone.js, shops.js
│   └── input/               # controls.js
└── vendor/
    └── three.min.js         # Three.js local para funcionamento offline
```

## Principais controles

* **W / A / S / D** ou **Setas**: movimentação
* **E** ou **Espaço** (toque): ação contextual (arar, plantar, regar, colher, falar, embarcar)
* **R**: alternar ferramenta (Regador / Enxada)
* **Q / C** ou arrastar mouse: girar câmera
* **V**: alternar 1ª / 3ª pessoa
* **I**: inventário • **K**: calendário e horários do 402 • **P**: celular do Macho • **Esc**: pausar / fechar modais

## Otimizações aplicadas nesta versão

* Remoção da pasta `.git/` do pacote de distribuição (~3,3 MB economizados).
* Divisão do `game.js` monolítico em 17 módulos em `src/` e do `style.css` em 5 folhas em `styles/`.
* Remoção de `preserveDrawingBuffer: true` do `WebGLRenderer` e ajuste adaptativo de `pixelRatio` (1.5x) e sombras (`1024px`) em dispositivos móveis.
* Adição de `disposeObject3D()` na reconstrução de animais e galinhas para evitar vazamento de VRAM.
* Eliminação de alocações `new THREE.Vector3()` por frame em `updateCamera()`.
* Pausa automática do loop `requestAnimationFrame` quando a aba fica oculta (`visibilitychange`).
* `SoundFX` aprimorado com `masterGain`, controle de volume e persistência de mudo em `localStorage`.
* Avatar `assets/profile.jpg` redimensionado e convertido para `assets/profile.webp` com fallback `<picture>`.

## Correções e limpeza visual (v2)

* **Correção de crash na inicialização:** removida chamada prematura de `syncChickensToCount(3)` dentro de `src/world/countryside.js` (executada antes de `src/entities/farm.js` carregar).
* **Correção de animais invisíveis no save:** `loadSavedGame()` agora reconstrói corretamente as malhas 3D de vacas, ovelhas, porcos e galinhas ao recarregar o jogo.
* **Modais e controles mais estáveis:** criado `closeAllModals()` para impedir sobreposição de janelas, bloqueio durante sono/morte, teclas `I / T / K / G / L / O / P` agora alternam (abrem e fecham) o próprio modal, e correção de teclas de movimento presas fora do modo jogável.
* **Transição de sono segura:** timers do sono são rastreados e cancelados em caso de reinício ou morte (`clearSleepTimers()`).
* **Redução drástica do excesso de placas:** removidas ~48+ placas redundantes e etiquetas flutuantes em objetos, NPCs, animais e cercados; mantidos apenas os marcos principais reais (ônibus/trem, fachada da casa, plaquinha `402`, fachada do Terminal e plataforma 7-Rubi, portão `ETECAMP`, totem `Estação Botujuru` e plaquetas discretas nas portas das salas).
* **Loop de movimento Zero-GC:** eliminação de `new THREE.Vector2`/`Vector3` por frame em `updateGame(dt)`.

## Melhorias da v3 (Lojinhas 3D + Inventário & Hotbar Estilo Minecraft)

* **Modelos 3D das lojinhas reconstruídos e placas restauradas:** Bancas do Terminal, Quiosque do Pastel & Caldo de Cana, Loja da Estação CLP e Cooperativa Rural agora possuem 4 pilares completos até o chão (sem toldos flutuando), toldos listrados, detalhes no balcão (caixotes com hortaliças, estufa com pastéis, moenda de cana, painel traseiro com enxadas especiais, balde, tesoura, registradora e sacos de sementes) e suas respectivas placas bem encaixadas.
* **Inventário Unificado de 45 Slots (sem limite de stack):** todos os itens do jogo (regador, enxadas, tesoura, baldes, adubos do Kaio, vaselina, pacotes de sementes, colheitas, produtos animais e pratos cozidos) ficam em uma grade de 36 slots da mochila + 9 slots da Hotbar (`I`), com clique esquerdo (pegar/mover/empilhar/trocar), clique direito (dividir pilha pela metade ou colocar 1 unidade), `Shift+Clique` (transferência rápida), teclas `1–9` sobre um slot (troca direta com a Hotbar) e botão `✨ Organizar`.
* **Hotbar inferior (9 slots) + itens 3D na mão:** troca rápida pelas teclas `1–9`, roda do mouse (e `Shift + Scroll` para zoom) ou clique/toque; o personagem segura em 3D (em 3ª e 1ª pessoa) o regador, as enxadas, baldes, tesoura, frascos de adubo, vaselina, pacotes de sementes, hortaliças e pratos.

## Melhorias da v4 (Montaria na Onça, NPCs da ETECAMP e Balanceamento)

* **Montaria na Onça corrigida:** adicionada sela de couro, cinta, estribos e rédeas na Onça Domada (`src/world/countryside.js`); ajustada a altura do assento (`+0.37m`), deslocamento na sela, rotação correta das pernas abertas para fora (sem atravessar o corpo da onça), canelas acompanhando os estribos, braços segurando as rédeas e balanço sincronizado com o galope (`src/core/loop.js`, `src/systems/gameplay.js`).
* **Modelos 3D dos NPCs da ETECAMP aprimorados (`src/world/terminal.js`):** mantido o visual característico de cada personagem (incluindo B****** e T******* cabeçudas com corpo fino, óculos do Muzzonline/Marcelo e sobretudo do Kaio), agora com pescoço, orelhas, olhos com pupila/brilho, sobrancelhas, nariz, boca, óculos com armação vazada e lentes translúcidas, cabelos em camadas, mangas, cinto com fivela, tênis com solado, mochilas/acessórios e animação suave de idle na cabeça.
* **Spawn da Onça balanceado:** cooldown aumentado (150s inicial, 110s ao amanhecer, 210s após derrotar) e checagem reduzida de 30% a cada 6s para 9% (com animais) / 5% (sem animais) a cada 18s.

## Melhorias da v5 (Layout dos Banheiros/Corredor Horizontal da ETECAMP & NPCs)

* **Banheiros e Corredor Horizontal da ETECAMP (`src/world/etec.js`, `src/systems/gameplay.js`):** banheiros realocados encostados na parede externa do fundo (`x = +16`) e na parede divisória da Sala 1AI (`z = 0`) com profundidade reduzida (`6.2m`), deixando o **corredor horizontal à direita dos banheiros** (`z = 6.2..11.0`) e atravessando os **dois lados do corredor principal** (`x = -16..+16`, com `Lab. Química` ajustado para `z = 0..6.2`). As 2 pias/bebedouros foram rotacionadas voltadas para o corredor horizontal e tiveram suas coordenadas de interação atualizadas; removida a abertura preta nas paredes externas com janelões claros nas duas pontas do corredor.
* **Professor Marcelo (`src/world/terminal.js`, `src/world/etec.js`, `src/world/countryside.js`, `src/ui/modals.js`):** visual atualizado para professor normal de meia idade (camisa cinza com gola e bolsinho, calça jeans azul, cabelo grisalho lateral com topo calvo e óculos quadrados, sem colete tático ou rádio), mantendo intactas as vendas de vaselina e a ajuda contra onças no sítio.
* **Muzzonline e Pão (`src/world/terminal.js`, `src/world/etec.js`):** removidas as duas listras estranhas (alças) do torso; Muzzonline agora usa **moletom cinza** (mangas compridas, capuz e bolso canguru) e Pão agora usa **óculos pretos** e **camisa da ETEC vermelho e preto**.

## Melhorias da v6 (Expansão da ETECAMP sem cortar Labs + Banheiros fiéis ao croqui)

* **Expansão do prédio da ETECAMP (`84 m` em Z, `z = -33..+51`):** nenhum laboratório ou sala foi reduzido — o **Lab. de Química** foi restaurado com tamanho integral (`13m × 12,2m`), todas as outras salas/labs mantêm `11m × 12,2m`, e o **Corredor Horizontal** (`z = 13..18`, `5m` de largura) foi inserido em faixa dedicada atravessando os **dois lados** do Corredor Principal (`x = -16..+16`).
* **Banheiros F/M fiéis ao croqui (`z = 0..13`, `x = 3.8..16.0`):**
  * Encostados na parede externa do fundo (`x = 16.0`) igual às outras salas.
  * Área aberta na frente (`x = 3.8..6.8`, `z = 3.6..9.4`) fazendo parte direta do Corredor Principal.
  * **Muro central** (`z = 6.5`, `x = 6.8..16.0`) encostado na parede do fundo dividindo o lado Feminino (esquerda) e o lado Masculino (direita).
  * **Pia grande com torneiras** em cada lado (espelhadas, com espelho e interação de beber água).
  * **Entradas abertas no fundo** (`x = 13.0..16.0`) dando acesso às áreas internas do Feminino (esquerda) e Masculino (direita).

## Melhorias da v7 (Placas fixadas, Zoom exclusivo no Scroll e Félix atualizado)

* **Fim das placas flutuantes (`src/world/etec.js`, `src/world/terminal.js`, `src/world/countryside.js`):** adicionada verga/parede superior (`y = 2.45..4.20`) e batente acima de todas as portas das salas/labs da ETECAMP com as plaquetas coladas rente à parede; adicionados suportes/hastes nas placas da Estação Botujuru, Linha 7-Rubi e nas 4 lojinhas.
* **Scroll exclusivo para zoom da câmera (`src/input/controls.js`):** a roda do mouse agora ajusta apenas a distância da câmera (`state.camDist`) e nunca altera o slot da hotbar/inventário.
* **Modelo 3D do Félix (`src/world/terminal.js`, `src/world/etec.js`):** cabelo reformulado para **grande e encaracolado** (`curly_big`) com volume na cabeça sem cair longo abaixo da nuca, e adição de **óculos retangulares metálicos cinza** (`metalRectGlasses`).

## Melhorias da v8 (FPS/InstancedMesh, Câmera Anti-Parede, Minimapa, Metas, Som Ambiente & Configurações)

* **Salto de FPS e renderização (`src/world/etec.js`, `src/core/engine.js`, `src/core/loop.js`):**
  * Todas as 81 carteiras, cadeiras e PCs da ETECAMP (~1.323 meshes) e as 200 gotas de chuva agora usam **`THREE.InstancedMesh`**, eliminando mais de **1.500 draw calls**.
  * Redução de 8 `PointLight` simultâneas no corredor da ETEC para 3 luzes estratégicas + luminárias instanciadas.
  * **Sombra dinâmica seguindo o jogador** (alinhada em grade de 2 m para não tremer), cobrindo todo o Pasto Oeste e Pasto Leste.
  * Eliminação de alocações `new THREE.Color()` por frame em `updateSkyAndTime()`.
* **Câmera anti-parede (Spring-Arm) & feedback de dano (`src/core/loop.js`, `src/systems/extras.js`):** a câmera em 3ª pessoa detecta paredes internas na Casa, Porão e ETECAMP para nunca atravessar o cenário; ataques da Onça agora disparam *screen shake* e flash vermelho.
* **Minimapa 2D, Próximo Ônibus 402 e Metas Diárias (`src/systems/extras.js`):** minimapa ao vivo (tecla `N`) mostrando canteiros, NPCs, Onça e pontos de interesse de todos os 6 locais, indicador do próximo Ônibus 402 e 3 metas diárias com recompensas em dinheiro e reputação.
* **Áudio ambiente, passos e música opcional (`src/core/audio.js`):** som procedural de chuva, brisa/grilos em Pau Arcado, ambiente urbano no Terminal, passos diferenciados (grama vs. piso duro) e música lo-fi procedural ativável nas configurações.
* **Configurações completas + Backup do Save (`index.html`, `src/systems/extras.js`):** menu de pausa agora inclui slider de volume, som ambiente, música lo-fi, qualidade de sombras (Alto/Médio/Desligado), chuva, minimapa e botões de **Exportar / Importar Save (JSON)**.
* **Inventário blindado e mais prático (`src/systems/inventory.js`, `shops.js`, `modals.js`, `gameplay.js`):** checagem de espaço (`canAddItemToInventory`) antes de cobrar em compras, suporte a **Drag-and-Drop** entre slots e botão rápido **"🌱 Comprar +5 Sementes"** direto no prompt ao ficar em um canteiro arado sem sementes na mão.

## Correções da v9 (Altura das portas e fechamento do teto da ETECAMP)

* **Vão do teto eliminado na escola inteira (`src/world/etec.js`):** todas as paredes internas (`addInteriorWall`), vergas acima das portas e paredes verdes frontais das salas/auditório agora sobem de `4,20 m` para **`4,82 m`**, encostando totalmente no teto (`y = 4,80 m`); o material do teto também recebeu acabamento claro sem reflexo esverdeado.
* **Portas proporcionais ao personagem (`src/world/etec.js`):** vão livre de todas as portas internas da ETECAMP elevado de `2,44 m` para **`3,45 m`** (folha azul de `3,38 m`, placa da sala a `3,90 m` e plaquetas dos banheiros a `3,15 m`), dando folga confortável acima do chapéu do Alyffer (`3,09 m`). As entradas externas do prédio no campus também foram elevadas para `3,40 m`.

## Melhorias da v10 (Jessy no Lago, Lanche da ETEC & Correções Finais)

* **Novo NPC no Lago ao lado da fazenda — Jessy (`src/world/countryside.js`, `src/ui/modals.js`, `src/systems/gameplay.js`, `src/core/loop.js`):**
  * Homem alto (~2 metros de estatura) tomando banho no **Lago de Pau Arcado** (acessível desde o Dia 1 pela trilha ao leste da Estrada do Garcia ou pela porteira do Pasto Leste), vestido com **camisa da ETEC (vermelho e preto)**, **bermuda preta** e **tênis preto** visível sob a água translúcida, com ondinhas animadas ao redor.
  * **Responde perguntas de matemática** (soma, subtração, multiplicação, divisão, potências, porcentagens como `25% de 240`, raízes como `raiz(144)` e equações de 1º grau como `2x + 6 = 14`) com avaliador seguro sem `eval()` — e solta **loucuras aleatórias** no meio das respostas!
  * **Lanche na borda do lago:** sobre uma pedra lisa ao lado do Jessy ficam uma **bolacha da ETEC de Campo Limpo** dentro de um **saco plástico transparente** amarrado e um **copo branco de leite com chocolate**.
* **Correções adicionais encontradas na auditoria:**
  * **Vão do teto da Casa do Alyffer corrigido (`src/world/house.js`):** divisórias internas subiram de `3,70 m` para `4,42 m`, encostando totalmente no forro (`y = 4,40 m`).
  * **Tecla `Esc` em campos de texto (`src/input/controls.js`):** agora fecha também o modal de NPC ao sair do campo de matemática do Jessy.
  * **Minimapa (`src/systems/extras.js`):** agora exibe o Lago de Pau Arcado, a trilha de acesso e o marcador do Jessy.

## Correções da v11 (Pular Cercas, Fim das Paredes Invisíveis, Jessy, Caneca & Montes)

* **Sem paredes invisíveis e cercas puláveis (`src/core/engine.js`, `src/world/countryside.js`, `src/core/loop.js`):** removidos os limites invisíveis apertados e colisores fantasma das expansões não compradas; todas as cercas do sítio e dos currais agora têm a propriedade `jumpable: true`, permitindo ao jogador **pular por cima de qualquer cerca com Espaço**.
* **Glitch visual da cabeça do Jessy corrigido (`src/world/countryside.js`, `src/core/loop.js`):** eliminada a coplanaridade/z-fighting entre cabelo, testa, olhos, boca e camisa; removida a oscilação vertical que fazia o rosto tremer e piscar branco.
* **Diálogo do Jessy simplificado (`src/ui/modals.js`):** removida a menção de "(bolacha com leite ao lado)" no cabeçalho/abertura e removidos os botões de exemplos de contas, deixando apenas a caixa limpa para digitar a conta e resolver.
* **Caneca branca com alça fora da água (`src/world/countryside.js`):** o copo virou uma **caneca branca com alça lateral** (`TorusGeometry` em "C") cheia de leite com chocolate, e a pedra com o saco transparente da bolacha da ETEC + caneca foi movida completamente para a margem seca fora da água.
* **Montes e árvores reposicionados (`src/world/countryside.js`):** o monte ao lado do lago que invadia a estrada e engolia uma árvore foi movido bem para trás (`x = 136`, fora de toda a área jogável, estrada, lago e árvores).

## Melhorias da v12 (Vegetação/Ambientação, Hitbox nas Árvores, Jessy Só Matemática & 1ª Pessoa Fluida em F4)

* **Vegetação, matos, flores e pedras (`src/world/countryside.js`):** ambientação rural completa dentro e fora da fazenda (280 tufos de capim, 62 arbustos em 2 camadas, 96 flores silvestres em 3 cores, 54 pedras pequenas instanciadas + 8 rochas grandes com colisor nos campos externos e lago), tudo otimizado via `THREE.InstancedMesh` mantendo alto FPS.
* **Todas as árvores com hitbox (`src/world/countryside.js`, `src/world/etec.js`):** removido o limite `|x| < 52` que deixava árvores externas sem colisor; todas as árvores da fazenda, arredores e campus da ETECAMP agora têm tronco sólido proporcional à escala.
* **Jessy focado apenas em Matemática (`src/ui/modals.js`, `src/systems/gameplay.js`):** removidas todas as loucuras e o botão aleatório; o diálogo exibe apenas o Jessy e a caixa limpa para digitar e resolver contas/equações de matemática.
* **Modo 1ª Pessoa totalmente reformulado (`src/core/loop.js`, `src/input/controls.js`, `src/systems/gameplay.js`, `index.html`):**
  * **Sem travamento ao andar:** removida a interpolação atrasada (`lerp`) de posição e o conflito de `lookAt`, usando posição travada com *headbob* sutil e rotação direta `YXZ`.
  * **Olhar livre com o mouse sem segurar clique:** suporte a **Pointer Lock** ao entrar em 1ª pessoa (com fallback automático de movimento livre do mouse e clique esquerdo pela mira central).
  * **Atalho `F4` e HUD mais limpo:** botão de 1ª Pessoa removido do topo da tela; agora **`F4`** entra e sai do modo 1ª pessoa instantaneamente.

## Melhorias da v13 (Console de Comandos `/`, Celular Comprável na Mão, Baú 3D, Jogar Ovos & HUD Limpo)

* **Console de Comandos (tecla `/`):** abra a barra de comandos apertando **`/`** e execute comandos como **`/money 99999`** (ou `/money +500`), `/give <item> [qtd]`, `/day <n>`, `/time <hora>`, `/tp <local>`, `/heal`, `/rain` e `/help`.
* **HUD mais limpo & fim da troca no `R`:** removidos da tela os 3 indicadores (`CESTA`, `ADUBO KAIO`, `REGADOR`), o botão de alternar Regador/Enxada e o botão livre do Celular; a tecla **`R`** não troca mais ferramentas (fica apenas para montar/descer da Onça), deixando a seleção de itens 100% na Hotbar (`1–9`).
* **Celular como item comprável no Terminal (`src/ui/shops.js`, `src/ui/modals.js`, `src/entities/player.js`, `src/ui/phone.js`):** o `📱 Celular do Macho` agora é comprado no Terminal CLP (R$ 180 na Loja da Estação ou nas Bancas), aparece em 3D na mão do jogador (1ª e 3ª pessoa) e só abre quando está segurado na mão (tecla `E` ou `T`).
* **Baú do Sítio no lugar da Composteira (`src/world/countryside.js`, `src/systems/inventory.js`):** composteira removida e substituída por um **Baú 3D de madeira com tampa articulada** e **36 slots de armazenamento com stack ilimitado**, com transferência rápida (`Shift+Clique`), arrastar-e-soltar e salvamento automático no `localStorage`.
* **Jogar Ovos (`src/systems/gameplay.js`, `src/core/loop.js`):** segure `🥚 Ovo Caipira` na mão e aperte **`E`** (ou **clique direito** no mapa / clique esquerdo em 1ª pessoa) para arremessar ovos 3D com arco de gravidade, partículas de gema/casca ao quebrar, dano de 12 HP na Onça, reações nos NPCs e 15% de chance de chocar um pintinho no quintal!

## Melhorias da v14 (Ragdoll do Orelha, Mouse 360° em 1ª Pessoa, Canteiros Compráveis, Maluquinho & Skin Padrão)

* **Orelha com Ragdoll & Modo Furioso Hitkill (`src/world/countryside.js`, `src/systems/gameplay.js`, `src/core/loop.js`):** chutar o Orelha (`X`) agora lança ele voando com física de ragdoll (gira nos 3 eixos, quica no chão, patas/orelhas soltas) e ele **nunca morre**; chutes repetidos podem deixá-lo **furioso** (olhos vermelhos brilhantes, corrida rápida atrás do jogador e **HITKILL** ao encostar).
* **Mouse travado 360° em 1ª Pessoa (`src/input/controls.js`, `src/systems/gameplay.js`, `src/core/loop.js`):** o mouse some da tela com Pointer Lock (girando 360° infinitamente sem bater na borda), com aviso clicável caso o navegador peça clique para travar e rotação contínua de borda como fallback.
* **Barra de comando limpa (`index.html`, `src/systems/extras.js`):** sem dicas, placeholders ou listas de comandos visíveis.
* **Economia de terrenos e canteiros de expansão (`src/systems/state.js`, `src/ui/shops.js`):** Pasto Oeste (`R$ 3.500`) e Fazenda Leste (`R$ 8.500`) agora vêm com seus 12 canteiros bloqueados para compra separada em lotes de +3 canteiros na Cooperativa, com preços reequilibrados.
* **Animação do Menino Maluquinho corrigida (`src/world/terminal.js`, `src/core/loop.js`):** rig reconstruído com braços pivotados nos ombros, pernas nos quadris com tênis acoplados e cabeça+panela articuladas em corrida natural.
* **Skin padrão do Alyffer melhorada (`src/entities/player.js`, `src/core/loop.js`):** cabelo completo sob o chapéu (nuca, laterais e topo), franja reta bem pequena na testa colada na aba do chapéu, além de olhos detalhados (esclera, pupila, brilho e sobrancelhas), nariz e boca redesenhada.

## Melhorias da v15 (Hitbox Orelha/Maluquinho, Chute no Maluquinho, Pointer Lock Real, Relógios 3D do 402 & Horizonte CLP)

* **Colisão sólida do Orelha (`src/core/engine.js`, `src/core/loop.js`, `src/world/countryside.js`):** adicionado `resolveEntityObstacles()` em todos os estados do Orelha (passeando, voando em ragdoll e perseguindo furioso), além de colisor no celeiro oeste — ele agora respeita e quica na casa, cercas, árvores e paredes.
* **Chutar o Menino Maluquinho (`src/world/terminal.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/input/controls.js`):** agora é possível chutar o Maluquinho (`X` ou botão na tela) para afastá-lo voando em ragdoll pelo Terminal, com colisão sólida em `terminalObstacles` (sem atravessar bancas, colunas, ônibus ou paredes).
* **Jessy branco (`src/world/countryside.js`):** tom de pele do Jessy no lago ajustado para pele clara (`#f6dac4`).
* **Correção definitiva do mouse em 1ª Pessoa (`src/core/engine.js`, `src/systems/gameplay.js`, `src/input/controls.js`):** corrigido o bug em `IS_MOBILE_DEVICE` que classificava telas desktop/notebook com `< 768px` de altura como celular e bloqueava o Pointer Lock! Agora o mouse trava corretamente dentro do navegador em 360° infinito (inclusive em `F11`), sem sair da tela.
* **Relógios Digitais 3D do Ônibus 402 & HUD mais limpo (`index.html`, `src/core/engine.js`, `src/world/countryside.js`, `src/world/terminal.js`):** removidos o botão `Loja` do topo e o selo de horário do 402 do HUD; instalados relógios/painéis LED 3D ao vivo no **Ponto 402 em Pau Arcado** e na **Baia 402 do Terminal CLP** mostrando a hora atual e quantos minutos faltam para o próximo ônibus.
* **Horizonte de Campo Limpo Paulista + Ambientação Sul (`src/world/countryside.js`):** trocados os 6 arranha-céus por **apenas 2 prédios pequenos** e **sombras/silhuetas de casas** no horizonte, além de árvores, arbustos, mato, pedras e postes ao longo de toda a estrada sul.
* **Controles movidos para Configurações (`index.html`, `styles/hud.css`):** removida a faixa de texto abaixo da hotbar e adicionada uma grade organizada de controles dentro do menu de Pausa/Configurações (`⚙️` / `Esc`).

## Melhorias da v16 (Quadra & Telhado ETEC, Interior Expandido, TVs, Sala Maker, Sala dos Professores, Refeitório c/ Cardápio Semanal & Olhos)

* **Quadra & Telhado da ETECAMP (`src/world/etec.js`, `src/core/engine.js`):** piso verde substituído por **concreto cru desgastado sem cor** (textura procedural com manchas, rachaduras e marcações apagadas); poste/tabela removidos ficando **só o aro e a rede colados direto na parede**; corrigido o *z-fighting* da faixa vermelha do telhado.
* **Notificações limpas e reposicionadas (`styles/hud.css`, `src/systems/gameplay.js`, `src/core/loop.js`):** toasts centralizados no topo para nunca encavalar com o minimapa e removidas notificações inúteis de ações repetitivas (chutes normais no Orelha/Maluquinho, troca de 1ª pessoa, carinho, ovadas comuns etc.).
* **ETECAMP expandida por dentro (`40 m × 102 m`):** corredor principal de `9 m`, salas mais amplas (`15,5 m × 12 m`) com **12 carteiras/sala** (via `InstancedMesh`), mesa do professor, armários, bancos e plantas no corredor, **TV em todas as salas e labs**, nova **Sala Maker** (impressoras 3D, laser/CNC, bancadas, kits e ferramentas) e nova **Sala dos Professores** (mesa de reunião, cantinho do café, sofá e armários).
* **Refeitório com Cardápio por Dia da Semana + Fim de Semana Fechado (`src/world/etec.js`, `src/systems/inventory.js`, `src/entities/player.js`, `src/systems/gameplay.js`):**
  * **Segunda & Terça:** Bolacha da ETEC (*madeira prensada*) + Copo de Leite c/ Chocolate (**aumentam a insanidade**).
  * **Quarta:** Ração do Exército (pote circular pequeno com leite, sucrilhos e colher azul — **aumenta mais ainda a insanidade**).
  * **Quinta:** Canjica ou Arroz Doce (mesmo pote circular pequeno com colher azul — **aumenta a sanidade**).
  * **Sexta:** Bolo de Cenoura Recheado com Chocolate (**aumenta ainda mais a sanidade**).
  * **Sábado e Domingo:** a ETECAMP fica **fechada**!
* **Cor dos olhos atualizada:** todos os NPCs com **olhos marrons** (`#5c3416`), Alyffer com **marrom mais claro** (`#9a6536`) e Jessy com **verde quase marrom** (`#4f5d32`).

## Melhorias da v17 (Lago Fundo 3D, Jessy Dentro da Água & Jacaré Agressivo)

* **Lago com profundidade real (`src/world/countryside.js`, `src/systems/gameplay.js`, `src/core/loop.js`):** o terreno principal recebeu recorte circular real (`THREE.ShapeGeometry`) e uma bacia 3D escavada (`THREE.LatheGeometry`, `-1,68 m` de profundidade) com declive suave, pedras submersas e água translúcida (`y = -0,10 m`). O jogador pode entrar e caminhar dentro do lago com desaceleração na água, respingos e som de água.
* **Jessy dentro do lago fundo (`src/world/countryside.js`):** Jessy agora fica com os pés no fundo do lago (`y = -1,68 m`) e a água até a altura do peito (com seus tênis pretos visíveis sob a água translúcida e ondinhas na superfície), mantendo a bolacha da ETEC e a caneca branca de leite com chocolate na margem seca.
* **Jacaré 3D no lago (`src/world/countryside.js`, `src/core/loop.js`, `src/systems/gameplay.js`):** jacaré blindado com placas dorsais, olhos amarelos de réptil, mandíbula articulada com dentes brancos e cauda articulada nadando no lago — quando o jogador se aproxima da água ou da margem, ele persegue e ataca com mordidas (`-28 HP`, *screen shake* e tela de morte própria). Pode ser enfrentado e afugentado com a Enxada (`1–9` + `E`/clique) ou ovos.

## Melhorias da v18 (Reformulação Visual Completa: Sítio, Casa & ETECAMP)

* **Texturas procedurais de alta definição (`src/core/engine.js`):** adicionadas texturas leves em `CanvasTexture` para tábuas de madeira, telhas cerâmicas, grama com variação natural, estrada de terra batida, paredes com reboco, telhado metálico ondulado, asfalto e telas de TV/laptop.
* **Sítio & Exterior da Casa (`src/world/countryside.js`):**
  * **Casa do Alyffer:** fundação de pedra, paredes de reboco, pilastras de canto, telha cerâmica, varanda com guarda-corpo e degraus, porta almofadada com vidro e maçaneta dourada, janelas com venezianas verdes e floreiras, banco com encosto, lanterna suspensa e torre da caixa d'água com escada metálica e tubulação.
  * **Galinheiro, Poço, Celeiro & Árvores:** galinheiro elevado com rampa, ninho de palha e comedouro; poço de pedras com manivela, corda e balde pendurado; celeiro vermelho com portas em X brancas, sótão de feno e cúpula; árvores com raízes, galhos, copas em 2 tons e pétalas caídas sob os ipês.
* **Interior da Casa (`src/world/house.js`):** piso de tábuas, rodapés, janelas com cortinas, cama com cabeceira/2 travesseiros e criado-mudo com abajur, estante com mangás variados e miniatura, escrivaninha com gaveteiro e laptop aceso, cozinha com armários aéreos, azulejos, fogão 4 bocas com coifa e mesa com 4 cadeiras, banheiro com gabinete, espelho iluminado e toalheiro, e sala com sofá com almofadas, mesinha de centro, rack, TV Smart e videogame.
* **ETECAMP Exterior & Interior (`src/world/etec.js` — Sala de Automação preservada intacta):** fachada com pilastras, janelas de alumínio com peitoril, marquise com pilares, portas envidraçadas, caixa d'água com anéis e escada, carros detalhados (faróis, lanternas, para-choques, retrovisores e calotas), postes de rua, Estação Botujuru com piso tátil e bancos; interior com portas com visor de vidro, TVs com tela viva e soundbar, lousas com bandeja/apagador/canetas e relógio escolar, mesas de professor completas e palco no auditório.

## Melhorias da v19 (Portal na Entrada do Sítio, Telhado da Casa, Terminal/Estação/Trem Reformulados, Montanhas & Anti-Tremedeira)

* **Placa "SÍTIO DO MACHO" movida para a entrada do sítio (`src/world/countryside.js`, `src/core/engine.js`):** removida da varanda da casa e instalada em um **portal rústico de madeira com telhadinho** sobre a porteira principal (`x = 12.5, z = 30.0`), exibindo apenas **"SÍTIO DO MACHO"**.
* **Telhado da casa corrigido (`src/world/countryside.js`):** substituído o antigo cone de 4 lados por um **telhado duas águas** perfeitamente alinhado com empenas triangulares de reboco, cumeeira e beirais limpos sem cantos sobrando.
* **Montanhas com textura de grama (`src/world/countryside.js`):** `hillMat` atualizado para a mesma textura procedural de grama do chão.
* **Plantas removidas das entradas das salas da ETEC (`src/world/etec.js`):** portas das salas e laboratórios 100% livres.
* **Terminal Urbano, Estação CLP & Trem Linha 7-Rubi reformulados (`src/world/terminal.js`, `src/core/engine.js`, `src/core/loop.js`):**
  * **Teto 100% sólido** no Terminal e na Estação (telha ondulada, forro branco, treliças, platibandas azul/rubi e luminárias LED — sem transparência fantasma).
  * **Bug da rampa/escada flutuante corrigido:** passarela elevada agora apoiada em pilares com guarda-corpos de vidro, torre de elevador panorâmica envidraçada e escada real com 14 degraus apoiada firmemente na plataforma.
  * **Ônibus e Trem CPTM Linha 7-Rubi remodelados:** trem de 2 vagões acoplados por sanfona com cabine aerodinâmica, para-brisas, faróis/lanternas, letreiro LED, portas duplas, janelas emolduradas, ar-condicionado, pantógrafo, truques com rodas, dormentes e catenária; ônibus com faixas, janelas individuais, porta, retrovisores, faróis, para-choques e calotas.
* **Fim dos glitches de tremedeira (`src/core/engine.js`, `src/world/countryside.js`, `src/world/terminal.js`, `src/world/etec.js`):** `camera.near` ajustado para `0.28` (+2,8x precisão de profundidade), `sunLight.shadow.normalBias = 0.045` eliminando *shadow acne*, e `polygonOffset` aplicado nos pisos/faixas sobrepostos.

## Melhorias da v20 (Trens Vermelhos, Casinha Histórica sem Escada, Placa do Terminal, Sala Maker de Estudo & Portal do Sítio)

* **Trens com linhas vermelhas (`src/core/engine.js`):** faixa dos vagões, cabine, pantógrafo e letreiro LED ajustados para vermelho vivo (`#cc1818`).
* **Estação CLP limpa (`src/world/terminal.js`):** removida a escada que atravessava a frente da casinha histórica; telhado da casinha de fundo fechado com empenas triangulares, beirais de madeira, janelas com travessas e relógio com ponteiros; placa do Terminal ajustada para exibir apenas **"Av. Alfried Krupp"**.
* **Menos arbustos e pedras perto do sítio (`src/world/countryside.js`):** redução de ~10% nos arbustos (`62 → 55`), pedras pequenas (`54 → 48`) e rochas grandes (`8 → 7`).
* **Sala Maker reformulada como sala de estudo colaborativa (`src/world/etec.js`):** mantém lousa, TV na parede e mesa do professor, com **4 mesas retangulares grandes** (6 lugares cada — maioria na sala) e **2 mesas circulares grandes** (5 lugares cada) com cadeiras modernas.
* **Portal e placa "SÍTIO DO MACHO" mais altos e 100% visíveis (`src/world/countryside.js`):** portal elevado para `5,65 m` e placa dupla-face suspensa abaixo da viga (`y = 4,75 m`, fundo em `4,18 m`), totalmente à mostra dos dois lados e sem risco do personagem bater a cabeça.

## Melhorias da v21 (Estação Azul, Trem Vermelho sem Placa, Bancos Corrigidos & Escopeta Calibre 12 + Balas)

* **Estrutura da Estação em Azul & Trem Vermelho sem Placa (`src/world/terminal.js`, `src/world/etec.js`, `src/core/engine.js`):**
  * Toda a estrutura da Estação CLP e da Estação Botujuru (platibandas da cobertura, guarda-corpos, passarela, topo do elevador, faixa da bilheteria, bancos e placas) agora usa **azul** (`blueTrimMat` / `#1e3a8a`), enquanto o **trem** ganhou faixas e detalhes em **vermelho vivo** (`#d91616`) e teve a placa/letreiro frontal removida.
* **Bancos corrigidos (`src/world/terminal.js`, `src/world/etec.js`):** corrigido o bug onde apenas os pés dos bancos apareciam (assentos e encostos adicionados corretamente aos grupos no Terminal, na Estação e nos fundos da ETECAMP).
* **Escopeta Calibre 12 & Balas de Escopeta (`src/entities/player.js`, `src/systems/inventory.js`, `src/ui/shops.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/core/audio.js`, `src/input/controls.js`):**
  * Comprável na **Loja da Estação CLP** (`🔫 Escopeta Calibre 12` por R$ 650 já com 6 balas grátis; `🔴 +8 Balas` por R$ 45 e `+24 Balas` por R$ 120).
  * Modelo 3D pump-action na mão em 1ª e 3ª pessoa, contador de munição direto na Hotbar, som procedural de tiro calibre 12 + bomba (`chk-chk`), disparo de **6 chumbos em cone de dispersão** com flash/fumaça/recuo ao apertar **`E`** ou **clicar**, causando alto dano na Onça e no Jacaré e lançando Orelha/Maluquinho em ragdoll.

## Melhorias da v22 (Escopeta com Duas Mãos em 1ª/3ª Pessoa, Recarga no R c/ Animação, Inventário Limpo + Botão `?` & Sensibilidade)

* **Escopeta segurada com as duas mãos em 3ª e 1ª pessoa (`src/entities/player.js`, `src/core/loop.js`):**
  * **3ª pessoa:** ambos os braços e antebraços seguram a escopeta firmemente à frente do corpo (mão direita na coronha, mão esquerda na telha de madeira) com balanço suave, recuo no disparo e deslizamento da telha pump.
  * **1ª pessoa:** viewmodel dedicado de duas mãos (`fpShotgunGroup`) com manga verde, mão direita no cabo, mão esquerda na telha deslizante (`fpPump`) e cartucho animado (`fpLoadShell`).
* **Recarga com a tecla `R` + Animação (`src/systems/state.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/core/audio.js`, `src/input/controls.js`):**
  * Carregador de **6 cartuchos** (`state.shotgunMag`) separado das balas reservas (`bala_escopeta`), salvo automaticamente.
  * Apertar **`R`** com a escopeta na mão inicia a recarga cartucho por cartucho (com animação da arma inclinando e a mão esquerda inserindo cada cartucho + som `reload_shell`), finalizando com a puxada da bomba (`pump_rack` — `chk-chk`), tanto em 1ª quanto em 3ª pessoa. Atirar no meio da recarga interrompe imediatamente se já houver bala carregada.
* **Inventário mais limpo + botão `?` (`src/systems/inventory.js`, `index.html`, `styles/hud.css`):**
  * Removidos os 2 botões superiores (`Mochila & Hotbar` e `Comprar Sementes`) e o card padrão com o ícone de mochila e texto explicativo.
  * Adicionado o botão **`?`** no canto superior direito do Inventário abrindo um quadro de ajuda com as dicas de controles e recarga.
* **Sensibilidade da câmera nas Configurações (`index.html`, `src/core/engine.js`, `src/systems/extras.js`, `src/input/controls.js`, `src/core/loop.js`):**
  * Controle deslizante de **25% a 250%** salvo em `localStorage`, ajustando em tempo real a velocidade de giro em 1ª pessoa (Pointer Lock, hover e bordas) e 3ª pessoa (mouse e toque).

## Correção da v23 (Escopeta em 3ª Pessoa com Duas Mãos Perfeita)

* **Escopeta em 3ª pessoa corrigida (`src/entities/player.js`, `src/core/loop.js`):** substituída a montagem no pulso por um modelo dedicado (`tpShotgunGroup`) alinhado horizontalmente para frente (`+Z`) com as duas mãos do personagem na posição exata (mão direita na coronha/gatilho e mão esquerda na telha de madeira), com recuo sincronizado, telha deslizante e cartucho vermelho visível na recarga (`R`) — mantendo a 1ª pessoa intacta.

## Melhorias da v24 (Reformulação Visual Completa de Todas as UIs — Estilo Tábua & Placa Esmaltada)

* **Identidade visual artesanal unificada (`styles/tabua.css`, `index.html`, `src/ui/modals.js`):**
  * **Moldura de curral + 4 pregos oxidados + corpo em linho quente:** todos os 12 modais do jogo (Tela Inicial, Loja/Cooperativa, Baú do Sítio, Inventário, Terminal/Vendas, NPCs, Calendário/402, Guia, Pausa/Configurações, Fogão, Loja da Estação e Tela de Morte) e a tela de sono receberam moldura de madeira texturizada, 4 rebites nos cantos e folha interna em linho quente (`#e4d6bb`), sem blur nem neon.
  * **Placas esmaltadas verde-escuro & tipografia Rokkitt/Arvo:** cabeçalhos, HUD superior, nome do item na Hotbar, banners de dia e aviso de Pointer Lock adotam placa esmaltada verde (`#245139 → #173826`) com dupla borda creme (`#f0e6cc`).
  * **Botões 3D táteis & slots escavados na madeira:** botões chanfrados que afundam fisicamente ao clicar (verde, ocre, madeira e terracota) e slots de Hotbar, Inventário e Baú escavados na madeira (`#7c5636` / `#8f6541`) com sombra interna profunda e selos de quantidade em verde esmalte.
  * **HUD completo, Minimapa, Metas, Console `/` & Celular:** minimapa com moldura de madeira, metas em quadro de linho, toasts/prompts rústicos e celular com capinha de madeira e interface harmonizada.

## Melhorias da v25 (Cenário Completo em Volta do Terminal, Estação CLP & ETECAMP)

* **Entorno do Terminal & Estação Campo Limpo Paulista (`src/world/terminal.js`):**
  * **Vale verde + Serras:** substituído o piso cinza infinito por um vale gramado cercado de morros verdes texturizados em todos os horizontes.
  * **Centro de Campo Limpo Paulista (Sul da Av. Alfried Krupp):** calçada ampla, semáforo, carros na avenida e 7 lojas/sobrados comerciais (Padaria Central, Farmácia Popular, Mercado Krupp, Papelaria ETEC, Lanchonete 402, Barbearia do Zé e Loja do Centro) com toldos, vitrines e os 2 prédios pequenos da cidade ao fundo.
  * **Praça com coreto (Oeste), Galpões industriais (Norte) & Encosta residencial (Leste):** praça arborizada com coreto ao lado do terminal, galpões no eixo ferroviário norte, ponte da Av. Alfried Krupp sobre os trilhos e o Rio Jundiaí, mata ciliar com árvores/arbustos instanciados e casinhas na encosta leste.
  * **Ferrovia e rio estendidos:** trilhos, brita, 312 dormentes instanciados, postes de catenária e o Rio Jundiaí estendidos para `±110 m` sem cortes bruscos.
* **Entorno da ETECAMP & Estação Botujuru (`src/world/etec.js` — Sala de Automação preservada intacta):**
  * **Bairro Botujuru completo:** ruas transversais oeste e leste, faixa de pedestres no portão principal, ponto de ônibus escolar, comércios de bairro (*Padaria Botujuru*, *Mercado da Estação*) e dezenas de casas/sobrados nos lados oeste, leste e sul da linha férrea.
  * **Ferrovia de Botujuru completa:** lastro, trilhos, 156 dormentes instanciados e postes/fio de catenária estendidos por `220 m`.
  * **Mata Atlântica & Serra nos fundos:** 56 árvores (incluindo ipês amarelos), 64 arbustos e 32 pedras em `InstancedMesh` subindo até os morros verdes ao redor do campus.

## Correções da v26 (Placas Comerciais & Fechamento dos Telhados das Casas)

* **Nomes de comércios no Terminal atualizados (`src/world/terminal.js`):** `"PAPELARIA ETEC"` renomeada para **"PAPELARIA SÃO JOSÉ"** e `"LANCHONETE 402"` renomeada para **"LANCHONETE DA PRAÇA"**.
* **Vãos triangulares dos telhados fechados em todas as casas (`src/world/terminal.js`, `src/world/etec.js`, `src/world/countryside.js`):** adicionadas empenas triangulares sólidas (`ExtrudeGeometry`) e cumeeiras alinhadas em todas as casas genéricas ao redor do Terminal/Estação (`addBgHouse`) e da ETECAMP/Botujuru (`addBotHouse`), além do celeiro oeste e do galinheiro no sítio.

## Revisão Geral da v27 (Correção de Bugs, Rebalanceamento Econômico/Combate & Otimização)

* **Bugs corrigidos:**
  * **Contraste no Celular (`styles/tabua.css`):** todos os textos de Only-Resenha, InstaRoça, Zap e ícones da Home ajustados para contraste alto escuro sobre o linho quente.
  * **Prioridade da tecla `E` (`src/systems/gameplay.js`):** segurar **Escopeta**, **Celular**, **Ovo**, **Vaselina** ou comida sobre canteiros não-maduros ou com a Onça ativa agora usa/dispara o item na mão corretamente.
  * **Sem duplicação no Baú (`src/systems/state.js`):** `chestSlots` é carregado antes de checar falta de regador/enxada, evitando duplicar itens guardados no baú.
  * **Virada de meia-noite completa (`src/systems/gameplay.js`, `src/core/loop.js`):** passar das `24:00` acordado atualiza mercado, encomendas, metas, ovos, animais, cardápio do Refeitório e fecha a ETEC no fim de semana.
  * **Lago profundo para NPCs/animais (`src/core/loop.js`):** Orelha (incluindo ragdoll), Onça, Onça Domada e Marcelo agora respeitam a altura do terreno/lago (`getYardEntityFloorY`) em vez de flutuarem em `y = 0`.
  * **Escopeta em 3ª pessoa adaptada às skins (`src/core/loop.js`):** altura e avanço da arma ajustados para as skins **PAC**, **Homem Guloso** e **Macho**.
* **Rebalanceamento (`src/data/config.js`, `src/systems/gameplay.js`, `src/ui/shops.js`):**
  * **Refeitório:** limite justo de **2 porções por dia** (`merendaTakenToday`).
  * **Alface Guloso vs Dourado:** bônus do Guloso ajustado para `65%` de `+1` e preço base do **Alface Dourado** elevado para `R$ 430`.
  * **Escopeta Calibre 12:** preço ajustado para `R$ 1.150` (`6` carregadas + `4` reservas), caixas de munição em `R$ 65` (+8) / `R$ 175` (+24) e dano calibrado em `11 × 6 = 66` máx. (equilibrando alcance contra a Enxada de Diamante corpo-a-corpo).
  * **Vaca Leiteira & Fogão:** **Leite Fresco** elevado para `R$ 130` e pratos cozidos elevados (`Salada R$ 185`, `Omelete R$ 160`, `Vitamina R$ 310`, `Risoto R$ 435`).
* **UX & Otimização (`src/world/countryside.js`, `src/world/terminal.js`, `src/world/etec.js`, `index.html`, `src/ui/modals.js`):**
  * Aspersores 3D adicionados também aos pastos **Oeste** e **Leste**, textos antigos atualizados (`Refeitório`, tecla `R`, aviso da Estação), código morto removido (`toggleEquippedTool`, `compostDoneToday`, `terminalRoofSlabs`, `invModalTab`) e geometrias/materiais das casas de fundo compartilhados em cache.

## Melhorias da v28 (Riozinho Fundo Sinuoso, Praça Grande com Parquinho, Rua Leste & Casas Relocadas na ETECAMP)

* **Riozinho fundo e sinuoso ao lado da ETECAMP (`src/core/engine.js`, `src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`):**
  * Substituída a rua lateral vazia (`x = +42`) por um **córrego natural escavado no terreno** (`-2,45 m` de profundidade, água translúcida em `-1,12 m` com correnteza animada) seguindo curvas orgânicas (`getEtecCreekCenterX`), com barrancos de terra/grama, pedras submersas com anéis de espuma, taboas nas margens, **ponte de concreto** na Rua João Julião Moreira, **ponte ferroviária** na Linha 7-Rubi e **passarela de madeira em arco** ligando a margem da escola à praça.
* **Praça Grande com Parquinho ("PRAÇA BOTUJURU") (`src/world/etec.js`):**
  * Praça de `30,5 m × 46 m` (`x = 53..83,5`) ao lado do riozinho com calçadão, caminhos em cruz, coreto central, placa de entrada, bancos de madeira, mesas de piquenique, postes ornamentais, canteiros de flores, árvores/ipês e um **Parquinho Infantil completo na areia** (balanço duplo, escorregador com casinha, gangorra, gira-gira e trepa-trepa).
* **Nova rua à direita da praça + Casas relocadas (`src/world/etec.js`, `src/core/loop.js`):**
  * Nova rua asfaltada (`x = 85..92,2`) com faixa amarela, calçadas, faixa de pedestres no cruzamento, postes e carros estacionados; **Mercado da Estação** e casas relocados para além da nova rua leste (`x = 100..115`), lado oeste e quadras sul fora do leito do riozinho.
  * Limite caminhável da área externa da ETEC expandido até `x = 93` para explorar a ponte, o riozinho, a praça, o parquinho e a rua leste (mantendo a **Sala de Automação** intacta).

## Melhorias da v29 (Riozinho Mais Limpo, Placa 402 Corrigida, Escadaria + Rampa de Cadeirante & Estação Botujuru Completa com 2 Plataformas e Passarela)

* **Riozinho mais natural (`src/world/etec.js`):** removido o excesso de pedras claras/bolas brancas na água e reduzidos em ~75% os arbustos repetidos nas margens.
* **Placa do Ponto 402 no sítio corrigida (`src/world/countryside.js`):** o poste agora termina sob a moldura da placa dupla-face **`402 JundMob`**, sem atravessar o texto.
* **Escadaria de Concreto + Rampa de Cadeirante (`src/world/etec.js`, `src/systems/gameplay.js`):** construída exatamente na saída sul ao lado do riozinho (`x = 26,2..32,8`, `z = 32..51,8`, subindo o monte de `y = 0,14` até `4,20 m`), com **28 degraus** de um lado, **rampa contínua de acessibilidade** do outro, **grade metálica divisória** acompanhando todo o trajeto e **muros laterais baixos** (~meia altura do personagem) com **corrimão metálico em cima**.
* **Estação Botujuru relocada no topo do monte com 2 Plataformas e Passarela (`src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/extras.js`):**
  * **Saguão de entrada + Plataforma 1 (lado da escada):** bilheteria, catracas abertas e trem sentido **Francisco Morato / Palmeiras-Barra Funda**.
  * **Passarela elevada sobre os trilhos ("pontezinha"):** escada norte subindo de `4,20 m` para `8,40 m`, ponte coberta com grades cruzando por cima das 2 vias e dos 2 trens vermelhos, e escada sul descendo para a Plataforma 2.
  * **Plataforma 2 (outro lado dos trilhos):** embarque (`E`) no trem sentido **Campo Limpo Paulista (Terminal)**.

## Correções da v30 (Montanhas, Praça, Calçadas, Passarela Aberta, Placas, Árvores, Casas Variadas & Carros Puláveis)

* **Montanhas afastadas das ruas e casas (`src/world/etec.js`):** serras periféricas reposicionadas para além dos limites do bairro (`x = -178 / +192`, `z = -142 / +158`), e talude da estação recuado para `z = 46`, deixando 100% das ruas e casas livres de invasão de terreno.
* **Praça Botujuru corrigida (`src/world/etec.js`):** caminhos recriados em blocos sem sobreposição (eliminando z-fighting e listras esticadas) e postes ornamentais movidos para as bordas gramadas fora da passagem.
* **Calçadas sem cortar cruzamentos (`src/world/etec.js`):** calçada da Rua João Julião Moreira dividida em 3 trechos, abrindo passagem limpa para a Rua Oeste (`x = -42`) e a nova Rua Leste (`x = 88,6`).
* **Passarela de Botujuru a céu aberto & placas elevadas (`src/world/etec.js`):** removido o teto da passarela sobre os trilhos (igual à estação real), pilares encurtados sob o deck e placas (`PASSARELA`, `PLATAFORMA 1`, `PLATAFORMA 2` e `ESTAÇÃO BOTUJURU`) elevadas acima do chapéu do personagem.
* **Árvore fora da bilheteria & casas variadas em frente à ETEC (`src/world/etec.js`):** removidas as árvores que entravam na estrutura da estação e adicionada uma fileira de casas variadas (sobrados com sacada, casas com varanda, casas modernas com platibanda e garagem) em frente à ETEC.
* **Hitbox sólida + pulo em cima dos carros (`src/core/engine.js`, `src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`):** todos os 9 carros da ETEC (estacionamento, rua principal e rua leste) agora têm hitbox sólida lateral e permitem pular no capô e no teto e descer com física suave de gravidade.

## Melhorias da v31 (Grades Ferroviárias, Hitbox das Casas & Calçadas Completas em Botujuru)

* **Grades metálicas bloqueando acesso aos trilhos (`src/world/etec.js`):** instaladas grades ferroviárias com mureta de concreto, postes, travessas, barras verticais em `InstancedMesh` e colliders sólidos não-puláveis ao longo de toda a faixa da Linha 7-Rubi (aterro leste norte/sul/cabeceira da ponte, base norte do talude oeste, trilhos elevados a oeste da estação, fechamento das pontas das plataformas e grade sobre o córrego antes da ponte ferroviária).
* **Hitbox sólida em todas as casas e árvores jogáveis (`src/world/etec.js`):** todas as casas variadas (`addVariedHouse`) e casas/comércios de bairro (`addBotHouse`) agora geram hitbox AABB alinhada à rotação (cobrindo corpo, varanda e muro/portão frontal), além de hitbox nos troncos das árvores da área explorável.
* **Calçadas completas e niveladas (`src/world/etec.js`, `src/systems/gameplay.js`):** adicionada calçada sul com meio-fio em frente às casas do lado leste do riozinho (`x = 49,5..136,0`), entradas pavimentadas ligando a calçada aos portões das casas, remoção da mureta sobrando na frente das casas oeste e ajuste de `getFloorYAt` em todas as calçadas.

## Correções da v32 (Revisão Completa da ETECAMP & Estação Botujuru — 9 Bugs Corrigidos)

* **Passarela sobre os trilhos desbloqueada (`src/world/etec.js`):** o collider 2D das grades ferroviárias oeste agora termina em `x = 6,35` (antes da passarela elevada), mantendo apenas o trecho visual sob a ponte para liberar 100% a travessia até a Plataforma 2 (trem para Campo Limpo Paulista).
* **Calçada sul contínua sobre a ponte do riozinho (`src/world/etec.js`, `src/systems/gameplay.js`):** tabuleiro e pilares da ponte da Rua João Julião Moreira ampliados até `z = 33,1`, guarda-corpo sul reposicionado para `z = 32,85` ligado à mureta lateral e calçada sul contínua com piso sólido em `getFloorYAt`.
* **Grade sobre o córrego ancorada até o fundo (`src/world/etec.js`):** postes e barras verticais da grade ferroviária sobre o riozinho agora descem até o leito (`-2,55 m`), sem flutuar acima da água.
* **Sala Maker reorganizada sem colisões (`src/world/etec.js`):** 4 mesas retangulares (colunas oeste e centro) e 2 mesas circulares (coluna leste) com corredores livres `≥ 1,3 m` e zero cadeiras encavaladas.
* **Entradas das casas, muro de arrimo, limites, árvore e portão automático (`src/core/engine.js`, `src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/extras.js`):** altura `0,12 m` aplicada apenas nas entradas pavimentadas exatas (`etecDriveways`), collider adicionado em `creekRetWall`, limites externos da ETEC ajustados (`minX = -46,5`, `maxX = 94,2`), árvore removida da calçada sul oeste e curso do portão automático ajustado (`5,8 m`) para não vazar além do muro oeste.

## Melhorias da v33 (NPC Filipe no Parque da ETECAMP)

* **Novo NPC Filipe na Praça Botujuru (`src/core/engine.js`, `src/world/etec.js`, `src/core/loop.js`, `src/systems/gameplay.js`, `src/input/controls.js`, `src/ui/modals.js`, `src/systems/extras.js`):**
  * **Visual fiel:** estatura de **meia altura** (`scale 0.64 × 0.56 × 0.64`), **cabelo curto e simétrico**, **camisa branca**, **calça jeans** e **tênis All Star** (lona preta, biqueira branca, sola branca com listra preta, cadarços e patch lateral).
  * **Movimento e pulo:** gira continuamente em círculo sempre no mesmo ponto do parque (`x = 66,2, z = -1,0`, raio `1,65 m`) e dá pulos periódicos com animação de braços e pernas.
  * **Chutável com retorno garantido:** pode ser chutado com **`X`** (ou botão `🦵 Chutar o Filipe`, além de ovos e escopeta), voando em ragdoll 3D completo e sempre se levantando e correndo de volta ao seu local exato para voltar a andar em círculo e pular. Também possui diálogo próprio com **`E`** e marcador branco/azul no minimapa.

## Melhorias da v34 (Placas Limpas sem Descrições, Atualização Geral de Texturas & Revisão Completa do Mapa)

* **Placa da Praça removida & descrições retiradas das placas (`src/world/etec.js`, `src/world/countryside.js`, `src/world/terminal.js`):**
  * Removida a placa **"PRAÇA BOTUJURU"** (e seu collider) que ficava na entrada sul do parque.
  * Removidas as descrições/subtítulos de todas as **16 placas de salas/labs** dentro da ETEC, da fachada **ETECAMP**, da entrada **ESTAÇÃO BOTUJURU**, da **COOPERATIVA RURAL**, das **BANCAS DO TERMINAL**, do **PASTEL & CALDO DE CANA**, da **LOJA DA ESTAÇÃO CLP**, da placa **CAMPO LIMPO PAULISTA** e de todos os comércios do Centro e de Botujuru (preservando os avisos direcionais das plataformas, passarela, `Av. Alfried Krupp` e `402 JundMob`).
* **Texturas desatualizadas modernizadas em todo o mapa (`src/world/countryside.js`, `src/world/house.js`, `src/world/terminal.js`, `src/world/etec.js`, `src/core/engine.js`, `src/core/loop.js`):**
  * **Sítio:** pastos de expansão Oeste/Leste (`westLawn`/`eastLawn`) com textura de grama e `polygonOffset` sem sobrepor `yardLawn`; cercas, bebedouros, Baú do Sítio e Cooperativa com textura de madeira; margem do lago com reboco/areia texturizada; árvores da estrada sul com casca e copas em 2 tons.
  * **Casa & Porão:** paredes do Porão Secreto com reboco escuro texturizado e `polygonOffset` nos azulejos e tapete da sala.
  * **Terminal & Estação CLP:** **Rio Jundiaí** com textura de água e correnteza animada, Bancas/Pastel com madeira texturizada e casas de fundo com reboco.
  * **ETECAMP (Sala de Automação intacta):** pátio/calçadas/plataformas com textura de concreto desgastado, muros perimetrais e corredor interno com reboco texturizado, madeira com tábuas e `polygonOffset` nos pisos internos.
* **Bugs e inconsistências corrigidos (`src/world/etec.js`, `src/world/terminal.js`, `src/systems/gameplay.js`):**
  * Adicionados tirantes metálicos de fixação nas placas suspensas (`nextTrainBoard` no Terminal e `p1Sign`, `p2Sign`, `passSign` em Botujuru) para não flutuarem no ar.
  * Adicionada hitbox sólida nos **5 canteiros de flores** da praça e no **ponto de ônibus escolar** (`busSh`).
  * Calibrada a altura do piso da **caixa de areia do parquinho** (`y = 0,20 m`) para os pés não afundarem na areia.

## Melhorias da v35 (Reformulação Completa dos Modelos de Casas e Comércios em Botujuru / ETEC)

* **Fim dos bugs visuais nas casas (`src/world/etec.js`):**
  * **Casa com Varanda (`varanda`):** agora possui deck elevado, telhadinho inclinado com testeira, guarda-corpo de madeira e 3 pilares com base de pedra bem recuados (`0,70 m+` de folga antes do muro frontal — nunca mais atravessa muro nem portão).
  * **Casa Moderna (`moderna`):** porta social e garagem metálica ondulada totalmente separadas (com marquise na porta, janela vertical e iluminação na garagem), além de portão largo e entrada pavimentada alinhados diretamente com a garagem.
  * **Sobrado 2 Andares (`sobrado`):** faixa divisória entre pisos, sacada real apoiada em 2 colunas estruturais até o piso do quintal, guarda-corpo nos 3 lados e porta-balcão envidraçada (acabando com a sacada flutuante).
  * **Casas Térreas e Comércios (`terrea` / `shop`):** substituído o modelo simples antigo por janelas emolduradas com travessas, peitoril e venezianas nas fachadas frontal e laterais, portas emolduradas com maçaneta e degrau, quintais cercados em **U** (muros laterais ligados à casa + pilastras + portão metálico, sem muros soltos flutuando), cimalha horizontal + empenas recuadas sem *z-fighting* e comércios (*Padaria Botujuru* e *Mercado da Estação*) com toldos com hastes, vitrines e letreiros estruturados.

## Melhorias da v36 (Inversão Completa dos Lados Esquerdo e Direito do Campus da ETECAMP)

* **Lado Direito (`+X`, Leste) (`src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/extras.js`):**
  * **Estacionamento**, vagas pintadas, os **4 carros estacionados** (com hitbox e pulo em cima), a **entrada lateral para o corredor interno** (`x = +11,0`, e tapete interno no lado direito em `x = +3,85`) e o **Portão Automático** (`x = +20..+28`, deslizando para dentro do muro leste ao se aproximar) foram movidos para o lado direito.
* **Lado Esquerdo (`-X`, Oeste) (`src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/extras.js`):**
  * **Quadra Poliesportiva** (`x = -23,2`), **cesta de basquete** colada na parede oeste do prédio (`x = -11,0`) com física e rebotes da bola calibrados, **Portão Azul** (`x = -26..-18`), **Caixa d'água cilíndrica com escada** (`x = -6,0, z = 17,8`) e **Sala de Automação** (`x = -32,5..-16,5`, mantendo todos os equipamentos, braço robótico, esteira, painéis CLP, bancadas e ocultação automática do teto) movidos para o lado esquerdo.
  * Bancos, árvores internas dos fundos e o minimapa da ETEC espelhados para manter tudo livre e sincronizado.

## Melhorias da v37 (Limpeza de Placa/Árvores/Notificações, Filipe Bravo no Parquinho & Enxadas -40% de Dano)

* **ETECAMP e Estação Botujuru (`src/world/etec.js`):**
  * Removida a placa azul **`ESTAÇÃO BOTUJURU`** no topo da escadaria (`entSign`).
  * Removidas as **4 árvores** dentro do pátio cimentado dos fundos da escola, preservando as árvores externas.
* **NPC Filipe no Parquinho Infantil (`src/world/etec.js`, `src/core/loop.js`, `src/ui/modals.js`, `src/systems/gameplay.js`):**
  * Agora circula continuamente **dentro do parquinho de areia** passando entre todos os brinquedos em ciclo de 16 pontos, mantendo o pulo, o ragdoll ao ser chutado e o retorno automático.
  * Visual atualizado com **olhos marrons** e **sobrancelhas franzidas**, além de **frases de raiva** no diálogo (`E`), em falas flutuantes perto do parquinho e ao ser chutado.
* **Enxadas rebalanceadas (-40% de dano) e textos limpos (`src/data/config.js`, `src/core/loop.js`):**
  * Removida a menção `"na Onça"` das descrições de todas as enxadas (agora exibem apenas `"X de dano"`).
  * Dano reduzido em ~40% em todas as enxadas: **Comum** `15`, **Gelo** `21`, **Fogo** `24` (+`11` queimadura), **Relâmpago** `33` e **Diamante** `45`.
* **Remoção de notificações inúteis (`src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/inventory.js`, `src/systems/state.js`, `src/ui/shops.js`, `src/ui/modals.js`, `src/systems/extras.js`):**
  * Removidos toasts e banners repetitivos (reprodução de animais/galinhas, alimentação, regador cheio, colheita, compras rotineiras, entrar/sair da casa, montar/descer da onça, etc.), mantendo apenas alertas importantes, erros e conquistas.

## Melhorias da v38 (Fúria Progressiva & Boss Filipe Voador de 500 HP no Chute 50!)

* **Fúria progressiva a cada chute (`src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/ui/modals.js`):**
  * Conforme você chuta o **Filipe** (`1` até `49`), a pele dele vai ficando progressivamente mais **vermelha e incandescente**, as sobrancelhas franzem cada vez mais, faíscas de raiva começam a subir da cabeça, ele anda mais agitado pelo parquinho e as falas ficam cada vez mais furiosas mostrando o contador `(k/50)`.
* **Transformação em Boss no Chute 50 (`src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/state.js`, `index.html`, `src/core/dom.js`):**
  * No **chute 50**, o Filipe explode em chamas, ativa uma **aura de fogo giratória**, **levanta voo** e se transforma no **Boss Filipe Supremo (`500 / 500 HP`)** com barra de vida de Boss no HUD.
  * Ele voa orbitando o jogador, dá **rasantes periódicos** (dando abertura para golpes de Enxada corpo a corpo), ataca lançando **bolas de fogo 3D** (`-18 HP` por acerto; abaixo de `250 HP` entra em Fase 2 mais veloz com rajadas de 3 bolas de fogo!) e pode ser derrotado com **Escopeta**, **Enxadas** (com mira vertical assistida em 3ª pessoa) ou **Ovos**.
  * Derrotar o Boss Filipe concede **`+R$ 350,00`** e **`+3 ⭐ Reputação`** e faz ele esfriar e voltar ao ciclo normal no parquinho.

## Melhorias da v39 (HUD Limpo `FILIPE TA PUTASSO!!!`, App Teams & Batalha Aérea Épica: Professor Marcelo 750 HP vs Boss Filipe 500 HP!)

* **HUD do Boss limpo (`index.html`, `src/systems/state.js`):** exibe apenas **`FILIPE TA PUTASSO!!!`** e o HP (`500 / 500 HP`), removendo o texto de dica embaixo (e adicionando a barra limpa **`PROFESSOR MARCELO — 750 / 750 HP`** enquanto ele luta).
* **Filipe continua putasso ao entrar na escola (`src/systems/gameplay.js`):** entrar e sair da ETECAMP preserva 100% o estado `bossMode` e o HP atual do Filipe.
* **Duas formas de chamar o Professor Marcelo (`src/ui/phone.js`, `src/ui/modals.js`):**
  * **App Microsoft Teams no Celular:** novo aplicativo **Teams** na tela inicial do celular com chat direto do Professor Marcelo para avisar que o Filipe está descontrolado no parquinho.
  * **Dentro da escola:** entrar na ETECAMP e falar pessoalmente com o **Professor Marcelo** no corredor para chamá-lo para a luta (ele sai voando na hora com diálogos de professor que "para os mininos").
* **Batalha Aérea Equilibrada (`src/world/etec.js`, `src/core/loop.js`, `src/systems/gameplay.js`, `src/core/audio.js`):**
  * **Professor Marcelo (750 HP):** voa com aura azul de Ki, **cai no soco no ar** com o Filipe (com faíscas e `POW/CLASH`), dispara **rajadas de Ki** (`4 × 9 dmg`) e carrega/dispara um **Kamehameha 3D gigante** (`56 dmg`) com áudio próprio.
  * **Filipe (500 HP):** voa em chamas, troca socos aéreos (`15 dmg`), dispara **esferas de fogo vermelhas** (`14 dmg` no Marcelo / `16 dmg` no jogador) e carrega acima da cabeça uma **Super Bola de Fogo Enorme** (`56 dmg` no Marcelo / `30 dmg` no jogador).

## Melhorias da v40 (NPC PH nos Fundos da ETECAMP, Pão Caseiro de Trigo, Missões Mais Difíceis, Mais Palavrões & Novos Comandos)

* **Novo NPC PH dentro dos fundos da ETECAMP (`src/core/engine.js`, `src/world/terminal.js`, `src/world/etec.js`, `src/ui/modals.js`):**
  * Posicionado no corredor dos fundos dentro da ETECAMP (`x = -2,6, z = -29,2`).
  * **Visual fiel:** cabelo preto curto, **bigode estilo Pablo Escobar**, olhos marrons, calça jeans, tênis vermelho e **blusa/corta-vento preta com capuz** (zíper prateado e 2 bolsos na frente; estampa branca da **caveira + `ES / MA / GA` + `Growth SUPPLEMENTS`** nas costas).
  * **Personalidade e loja:** age normal na maior parte do tempo mas coringa de vez em quando; vende a **Escopeta Calibre 12** e **caixas de munição (+8 e +24)**, podendo soltar um **`"HAHAHAHAHAH!!"`** repentino com risada de coringa ao comprar algo.
* **Diálogos com mais palavrões (`src/ui/modals.js`, `src/core/loop.js`, `src/systems/gameplay.js`):**
  * Falas mais escrachadas para os NPCs da escola e do parque, com destaque principal para **Muzzonline**, **Kaio Wendell**, **Filipe** e **PH**.
* **Pão Caseiro (`pao`) & Missões de NPCs mais difíceis (`src/data/config.js`, `src/systems/inventory.js`, `src/entities/player.js`, `src/ui/modals.js`):**
  * Adicionado o item **`🍞 Pão Caseiro`** (com modelo 3D próprio ao segurar na mão), preparado no fogão com **`3x Trigo 🌾`** e usado diretamente nas trocas com o **Pão**.
  * Missões do **Félix** e do **Pão** ficaram mais desafiadoras (exigindo maiores quantidades, receitas cozidas e Pães Caseiros).
* **Novos comandos de console (`src/systems/extras.js`):**
  * **`/give <item> [qtd]`** agora aceita aliases e comidas sem acento (ex.: `/give trigo 23`, `/give pao 5`, `/give salada 3`, `/give bolo 4`, `/give escopeta`).
  * **`/comida [item] [qtd]`** / **`/give_food`**: dá a comida escolhida ou um kit completo de comidas se usado sem argumentos.
  * **`/give_title <titulo>`**: libera e equipa qualquer título/skin (ex.: `/give_title Macho`, `/give_title Homem Guloso`, `/give_title Airfryer`, `/give_title PAC` ou `/give_title all`).

## Melhorias da v41 (Personalidades Refinadas, Arma Exclusiva do PH com Quantidade Dinâmica & Jessy Retrucando)

* **B****** e T******* sem palavrões (`src/ui/modals.js`, `src/ui/phone.js`):**
  * **B******: tom tranquilo e sereno, avisando a **T******* quando há alunos fazendo algo errado no Lab 24.
  * **T*******: sem palavrões e com novos diálogos sobre **ler lábios** (enxergando e lendo o que os alunos cochicham à distância).
* **Professor Marcelo autêntico e sem palavrões (`src/ui/modals.js`, `src/ui/phone.js`, `src/core/loop.js`, `src/systems/gameplay.js`):**
  * Diálogos, Teams e falas da batalha aérea atualizados com os bordões **"Oh meu"**, **"Ô pessoal"** e **"Olha o documento que mandei aí no Teams"**.
* **Armas removidas do Terminal + compra dinâmica de balas no PH (`src/ui/shops.js`, `src/ui/modals.js`, `src/systems/inventory.js`, `src/systems/gameplay.js`):**
  * Removida a seção de Escopeta e munição da Loja da Estação CLP (agora exclusiva do **PH** nos fundos da ETECAMP).
  * No PH, as balas agora aparecem em **uma única opção** com seletor de quantidade (`-`, campo numérico livre e `+`) e cálculo automático do valor (`R$ 8,00` por cartucho).
* **Jessy retruca palavrões e fora de tópico (`src/ui/modals.js`):**
  * Digitar palavrões/xingamentos ou qualquer coisa fora de matemática para o **Jessy** agora dispara respostas ácidas e bem-humoradas retrucando o jogador.
* **Muzzonline (`src/ui/modals.js`):**
  * Falas com ainda mais palavrões, incluindo piadas de duplo sentido/teor sexual seguidas de arrependimento imediato.

## Melhorias da v42 (Muzzonline com Espinhas & 20 Falas, Kaio Cientista Louco com Bomba Caseira/Unalmas/Brindes & NPC PDF com PDF Ultimate)

* **Muzzonline (`src/world/terminal.js`, `src/world/etec.js`, `src/ui/modals.js`):**
  * Adicionadas **espinhas (acne)** detalhadas no rosto do Muzzonline.
  * Pool expandido para **20 diálogos super diversificados** (apenas 2 raros com arrependimento), com piadas de duplo sentido/teor sexual, palavrões clássicos (`"Eita porra"`, `"caralho"`, `"filha da bulma"`, `"cuzão"`, `"arrombado"`, `"se fuder"`), **`"Posso perguntar?"`** (também usado pelo **Pão**) e **`"Complicado isso aí cara"`**.
* **Kaio Wendell — Cientista Louco (`src/systems/inventory.js`, `src/entities/player.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/ui/modals.js`, `src/core/audio.js`, `src/systems/extras.js`):**
  * Agora vende **💣 Bomba Caseira** (`R$ 85`, com modelo 3D na mão, arremesso com `E`/clique, explosão em onda de choque 3D e `65` de dano em área contra Onça, Jacaré, Boss Filipe e ragdoll em NPCs).
  * Novos diálogos sobre o jogo **Unalmas** e a **física quântica** dele, além de **chance de dar um item de graça** ao comprar ou conversar (por ser gente boa demais).
* **Novo NPC PDF & Habilidade `PDF Ultimate` (`src/world/etec.js`, `src/world/terminal.js`, `src/ui/modals.js`, `src/systems/state.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/input/controls.js`, `index.html`, `src/core/dom.js`):**
  * Posicionado na **Sala 3AI** ao lado do **Pão** (`x = 12,0, z = -33,2`), conhecido como **Pai de Família**.
  * Ensina a habilidade **`💥 PDF Ultimate`** (ativada com tecla **`U`** ou botão na tela, cooldown `8s`), disparando uma onda de choque dourada/vermelha com `120` de dano e tag `damageType: "pdf_ultimate"` pronta para derrotar os futuros 2 bosses mulher.

## Melhorias da v43 (PDF Reformulado + 5 Lutas Progressivas, Bigodinho no Pão & Correção Completa de Hitboxes!)

* **PDF Reformulado (`src/world/terminal.js`, `src/world/etec.js`, `src/ui/modals.js`):**
  * Removido o meme de Pai de Família; novo visual com **cabelo enrolado dividido ao meio na testa**, **camisa preta**, **calça cargo com bolsos laterais**, **sapato preto**, **bigodinho**, **olho marrom** e **corpo forte/atlético** com músculos à mostra sem exagero.
  * Diálogos misturando falas de pai embriagado / "bater na esposa" com conversas normais sobre **filmes**, **ENEM**, **animes (Cyberpunk: Edgerunners)** e **séries**.
  * **Pão** também ganhou **bigodinho** (`smallMustache: true`).
* **Sistema de 5 Lutas contra o PDF & `PDF Ultimate` (`src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/state.js`, `src/ui/modals.js`, `src/core/engine.js`):**
  * Para desbloquear a **`PDF Ultimate`**, é necessário enfrentar e vencer o **PDF 5 vezes** (`160 → 260 → 380 → 520 → 700 HP`), com velocidade, socos, arremessos de garrafas e ondas de choque cada vez mais fortes.
  * Descrição limpa: **`"Habilidade do macho opressor e pode ser usado contra certas mulheres..."`** (sem hitkill, dano balanceado `85`).
* **Correção geral de Hitboxes e Tiros Invisíveis (`src/world/etec.js`, `src/world/countryside.js`, `src/systems/gameplay.js`, `src/core/loop.js`):**
  * **Cadeiras e carteiras da escola (`etec_inside`):** colliders justos apenas nas carteiras/mesas (sem enroscar nas cadeiras nas salas, Refeitório, Auditório e Sala Maker) + possibilidade de subir em cima das mesas/bancos.
  * **Pedras (`countryside.js`):** todas as rochas grandes, pedras do lago e pedras médias agora permitem **subir/pular em cima** (`standableTopY`) com altura real para tiros (`hitHeight`).
  * **Parque & Parquinho (`etec.js`, `loop.js`):** coreto 100% caminhável por dentro (colisão só nos 6 pilares), balanço e trepa-trepa abertos sem parede invisível no meio, escorregador totalmente subível pela escada e descível pela rampa, gangorra/gira-gira/bancos/mesas/canteiros subíveis e sistema de `hitHeight` + `noBulletBlock` em todos os projéteis (escopeta, bombas e ovos) eliminando **100% das paredes invisíveis** ao atirar no parque.

## Melhorias da v44 (Correção de Cabelo/Z-Fighting, PH Fortinho, Diálogos Refinados de PDF/Kaio/Félix & Botões de Conversa Padronizados)

* **Correção de cabelo e visuais 3D (`src/world/terminal.js`, `src/world/etec.js`):**
  * **Pão e PH (`hairStyle: "short"`):** eliminadas todas as faces coplanares entre o cabelo e a cabeça — acabou o glitch de cabelo piscando (z-fighting).
  * **PDF (`hairStyle: "curly_middle_part"`):** parte traseira do cabelo reconstruída com capa base + 3 fileiras uniformes de cachos fechando 100% a nuca sem falhas de pele.
  * **PH fortinho (`athleticBody: true`):** ombros, peitoral e braços musculosos ajustados para a jaqueta Growth preta sem cobrir o zíper frontal.
* **Diálogos atualizados (`src/ui/modals.js`, `src/core/loop.js`):**
  * **PDF:** removidas todas as menções a Cyberpunk, animes, filmes e séries — diálogos focados nas piadas de pai embriagado/"bater na esposa" e conversas normais do dia a dia.
  * **Kaio Wendell:** falas sobre o jogo **Unalmas** detalhando a dificuldade de usar **física quântica para a mana**, **biologia nas criaturas do jogo** e **matemática para os demais sistemas**.
  * **Félix:** falas mais safadinhas com o Alyffer (*"homi lindo"*, *"homi guloso"*, *"vou te comer, Alyffer"*), inclusive ao conversar após concluir as missões.
* **Padronização de prompts e botões de conversa (`src/systems/gameplay.js`, `src/ui/modals.js`):**
  * Todos os NPCs exibem apenas **`Conversar com <Nome>`** no mapa e **`Conversar com <Nome>`** (com **`(+X% Insanidade)`** nos que aumentam a insanidade) dentro do diálogo.

## Melhorias da v45 (Insanidade Muzzonline 30% / Kaio 25%, Tiro em 3ª Pessoa Onde Clicar/Tocar & Experiência Mobile Perfeita em Retrato e Paisagem)

* **Balanceamento de Insanidade (`src/ui/modals.js`):**
  * **Muzzonline** agora dá **`+30% Insanidade`** e **Kaio Wendell** dá **`+25% Insanidade`**.
* **Tiro/Arremesso em 3ª Pessoa Onde Clicar ou Tocar (`src/systems/gameplay.js`, `src/input/controls.js`, `styles/hud.css`):**
  * Em 3ª pessoa, basta **clicar com o mouse ou tocar com o dedo** em qualquer lugar da tela segurando a **Escopeta**, **Bomba Caseira** ou **Ovo**: o Alyffer vira automaticamente para a direção do toque e dispara exatamente no ponto/mob clicado (com auto-snap inteligente para Onça, Jacaré, PDF e Boss Filipe voando no ar + retícula visual no ponto do clique).
* **Versão Mobile Completa — Tela Normal (Retrato) e Deitada (Paisagem) (`index.html`, `styles/responsive.css`, `src/core/dom.js`, `src/input/controls.js`, `src/systems/state.js`, `src/core/loop.js`):**
  * `styles/responsive.css` carregado por último após `tabua.css`, garantindo fidelidade responsiva em celulares com notch (`env(safe-area-inset-*)`).
  * **Botão rápido de Câmera (`📷 1ª / 3ª`)** na barra superior e ao alcance do polegar direito no mobile (e 1ª pessoa no celular sem aviso de Pointer Lock).
  * **Barra rápida no mobile:** botões **`🎒 Mochila`**, **`📷 1ª/3ª`**, e botões contextuais automáticos para **`🔄 Recarregar`**, **`🐆 Montar/Descer`**, **`⚡ Viajar / Adubar / Lamber`**, **`💕 Criar`** e **`📱 Celular`**, além de **`⌨️ Comandos (/)`** no menu de Pausa.
  * **Retrato (em pé):** hotbar de 9 slots adaptável em 100% da largura sem cortar nenhum slot.
  * **Paisagem (deitado):** barra superior fina em 1 linha, minimapa compacto e **hotbar centralizada entre o joystick esquerdo e os botões direitos**.

## Melhorias da v46 (Comando `/fly` PC + Mobile, Comando `/putasso` & Mais Diálogos no Félix e Marcelo)

* **Comando `/fly` (PC e Celular) (`src/systems/extras.js`, `src/systems/state.js`, `src/core/loop.js`, `src/input/controls.js`, `index.html`, `src/core/dom.js`, `styles/responsive.css`):**
  * Digite **`/fly`** (ou `/voar`, `/fly on`, `/fly off`) para ativar/desativar o voo livre com `1,55x` de velocidade e passagem livre por cima de cercas, muros e construções (com teto seguro em ambientes internos e até `42 m` ao ar livre).
  * **PC:** segure **`Espaço`** para subir e **`Shift`** (ou **`C`** / **`Ctrl`**) para descer.
  * **Celular (Retrato e Paisagem):** botão rápido **`⌨️ /`** direto na barra touch para abrir os comandos em 1 toque; com `/fly` ativo, o botão de pulo vira **`🪽 SUBIR`** (segurar para subir), surge o botão **`⬇️ DESCER`** (segurar para descer) e o atalho **`🪽 Pousar`** para desligar o voo em 1 toque.
* **Comando `/putasso` (`src/systems/extras.js`):**
  * Digite **`/putasso`** para colocar o **Filipe** imediatamente no modo **`FILIPE TA PUTASSO!!!` (`500 HP`)** voando na Praça da ETEC (ou restaurar os `500 HP` dele caso já esteja no modo Boss).
* **Mais diálogos para Félix e Professor Marcelo (`src/ui/modals.js`, `src/core/loop.js`, `src/systems/gameplay.js`):**
  * **Félix:** **14 falas safadinhas** variadas (*"homi lindo"*, *"homi guloso"*, *"vou te comer, Alyffer"*), com botão **`Conversar com Félix`** disponível mesmo durante as missões e seleção sem repetir a última frase.
  * **Professor Marcelo:** **17 diálogos no corredor** + **10 gritos na batalha aérea** + **6 falas de plantão no sítio** (sem palavrões, com os bordões **"Oh meu"**, **"Ô pessoal"** e **"Olha o documento que mandei aí no Teams"**), além do botão **`Conversar com Marcelo`** direto no modal.

## Melhorias da v47 (Hitbox Blindada da Bomba Caseira & Arremesso Explosivo de Todos os Mobs!)

* **Hitbox da Bomba Caseira 100% corrigida (`src/core/loop.js`, `src/systems/gameplay.js`):**
  * Substituída a checagem simples por **4 sub-passos contínuos por frame** com **raio esférico (`0,30 m`)**, impedindo que a bomba atravesse paredes finas, muros, prédios, cercas, pilares, mesas, teto/paredes internas ou mobs em movimento.
  * Colisão direta adicionada para **todos** os mobs e NPCs do mapa (Onça, Jacaré, Orelha, animais da fazenda, galinhas, Filipe normal e Boss, PDF, Maluquinho e NPCs da ETECAMP).
* **Explosão jogando os mobs para longe (`src/systems/gameplay.js`, `src/core/loop.js`):**
  * Raio da explosão ampliado para `6,5 m` com física real de lançamento aéreo (`blastVel`, gravidade, rotação no ar, quique no chão e recuperação suave) para **Onça Pintada**, **Jacaré do Lago**, **Orelha**, **animais da fazenda e galinhas**, **Filipe normal e Boss voador**, **PDF das 5 lutas**, **Menino Maluquinho**, **NPCs da escola** e a **bola de basquete**.

## Melhorias da v48 (Física Real de Parede/Chão da Bomba, Fios Abaixo da Passarela, Grades Sólidas & Trilhos Contínuos até o Horizonte!)

* **Bomba Caseira sem atravessar paredes ou chão (`src/core/loop.js`, `src/systems/gameplay.js`, `src/world/etec.js`, `src/world/terminal.js`):**
  * Física reconstruída com **6 sub-passos contínuos por frame**: a bomba **quica em paredes/muros/prédios/grades/trens** (com altura dinâmica relativa ao piso, inclusive nas plataformas `y = 4,2m` e passarela `y = 8,4m`), **cai no chão e explode** com raio ampliado (`7,2 m`) lançando todos os mobs para longe.
  * `getFloorYAt` atualizado com a altura exata dos **trilhos (`y = 3,45 m`)** e dos **taludes gramados Oeste e Leste (`3,35 m – 4,18 m`)**, além de colliders sólidos nos **trens da Linha 7-Rubi**.
* **Fios elétricos fora do meio da passarela (`src/world/etec.js`, `src/core/engine.js`):**
  * Rede aérea (catenária) reposicionada para **`y = 7,85 m`** (passando limpa **por baixo** da laje da passarela em `8,06 m`, com isoladores presos sob a ponte) e pantógrafos dos trens de Botujuru ajustados para tocar o fio sem varar o piso.
* **Grades da passarela e escadas 100% sólidas (`src/world/etec.js`, `src/core/loop.js`):**
  * Adicionado suporte a `minY` / `maxY` e sub-passos no movimento do jogador; todas as grades da passarela (`y = 8,40 m`), escadas e pontas das plataformas receberam hitboxes grossas voltadas para fora (`1,45 m`), impedindo qualquer queda através das grades.
* **Trilhos contínuos até o horizonte (`src/world/etec.js`):**
  * Corrigido o talude gramado Oeste (`y = 4,18 m`) que enterrava os trilhos (`y = 3,35 m`): agora há uma vala ferroviária rebaixada com muretas laterais, e brita, **334 dormentes por via**, **4 trilhos de aço**, postes e fios continuam sem interrupção por **`464 m`** (`x = -222` até `x = +242`) até sumirem na neblina do horizonte.

## Melhorias da v49 (Correção Definitiva da Explosão da Bomba, Passagem nos Muros/Grades & Novo NPC Mendigo Francelino "Pica-Pau")

* **Correção definitiva da Bomba Caseira (`src/core/audio.js`, `src/systems/gameplay.js`):**
  * Corrigido o erro `ReferenceError: tone is not defined` dentro de `sfx.play("explosion")` (e também em `ki_blast`, `kamehameha` e `pdf_ultimate`) em `src/core/audio.js`, adicionando `playNoise(...)` e corrigindo todas as chamadas para `playTone(...)`. Agora toda bomba quica em paredes, cai no chão, **explode com som, onda de choque e partículas** e **joga todos os mobs para longe**!
* **Passagem pelos muros e acesso sob a ponte (`src/world/etec.js`, `src/systems/gameplay.js`):**
  * O muro baixo cinza da calçada ao lado da rampa (`x = 35,9, z = 32,85`) agora é **pulável e subível** (`jumpable: true, standableTopY: 0.96`).
  * A grade metálica sobre o córrego (`z = 52,8`) recebeu uma **passagem aberta com portãozinho entreaberto** na margem oeste (`x = 34,6..38,2`, e trecho restante pulável), permitindo caminhar livremente até debaixo da ponte do trem.
* **Novo NPC Mendigo Francelino ("Pica-Pau") (`src/world/etec.js`, `src/core/engine.js`, `src/systems/gameplay.js`, `src/ui/modals.js`, `src/core/loop.js`):**
  * Posicionado sentado em um abrigo de papelão e cobertor sob a ponte ferroviária (`x = 37,05, z = 64,4`), com roupas rasgadas/remendadas de mendigo, **cabelo ralo** e um quadro de **"SLIDE ANIMADO ★"** com integral impossível ao lado.
  * Diálogos sobre ser ex-professor de matemática da ETECAMP que não sabia ensinar direito, colocava contas impossíveis, fazia **slides muito bonitos e animados** e era chamado de **Pica-Pau** (`Conversar com Francelino (+20% Insanidade)`).

## Melhorias da v50 (Auto-Explosão + Alcance Maior da Bomba, Ragdoll Sem Afundar no Chão & Buraco do Francelino Embaixo da Estação com Slides e Contas Sempre Erradas!)

* **Bomba Caseira explosiva no jogador e com alcance ampliado (`src/systems/gameplay.js`, `src/systems/state.js`, `src/core/loop.js`):**
  * Velocidade de arremesso aumentada (`23,0`, vida `3,8 s`) e raio de explosão ampliado para **`11,2 m`** (com onda de choque gigante).
  * Agora a explosão também **atinge e arremessa o próprio jogador** (com dano proporcional à distância e tela de morte própria `💣💥💀 EXPLODIDO PELA BOMBA DO KAIO!` se zerar o HP).
* **Ragdoll de todos os mobs corrigido (`src/core/loop.js`):**
  * Adicionado o cálculo trigonométrico exato `getRagdollGroundOffset(rx, rz, halfH, bodyR)` em **todos os 9 mobs/NPCs** (Orelha, Onça, Jacaré, animais da fazenda, galinhas, Menino Maluquinho, Filipe, PDF e NPCs da escola), garantindo que nenhum mob afunde ou atravesse o chão ao girar ou cair.
* **Francelino ("Pica-Pau") no Buraco Embaixo da Estação Botujuru (`src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/ui/modals.js`):**
  * Aberta a entrada direta no **buraco sob a Estação Botujuru** ao lado da rampa (`x = 26,3..34,3, z = 51,8..60,2`), com suporte multi-andar em `getFloorYAt`, câmera interna sem atravessar teto/paredes, lâmpada quente, mini projetor e **6 slides coloridos e animados de matemática** nas paredes.
  * Novo diálogo revelando que o **Francelino usou ChatGPT para passar na prova de professor na ETECAMP**, e **caixa de perguntas de matemática** onde o Francelino **sempre responde errado** com total confiança.

## Melhorias da v51 (Compra Direta de Canteiro Individual & Compra Direta de Terreno Bloqueado sem Abrir a Loja!)

* **Compra focada de Canteiro Selecionado (`src/systems/state.js`, `src/ui/shops.js`, `src/systems/gameplay.js`, `src/input/controls.js`, `index.html`, `src/core/dom.js`):**
  * Clicar ou apertar **`E`** em qualquer canteiro bloqueado não abre mais a loja completa da Cooperativa Rural: agora abre uma janela compacta dedicada **apenas à compra daquele canteiro específico** (`#X`), desbloqueando exatamente o canteiro escolhido (`state.unlockedPlotIds`, 100% compatível com saves antigos).
* **Compra focada de Terreno Bloqueado (`src/world/countryside.js`, `src/systems/gameplay.js`, `src/ui/shops.js`, `src/input/controls.js`):**
  * Corrigido o bug em que canteiros invisíveis dentro do **Pasto Oeste** ou **Fazenda Leste** bloqueados disparavam a loja completa ao entrar ou clicar lá.
  * Agora, ao entrar em um terreno bloqueado (ou interagir com ele), aparece **somente o terreno correspondente** (Pasto Oeste ou Fazenda Leste) com placa 3D `"À VENDA"` no cenário e janela direta apenas para comprar aquele terreno.

## Melhorias da v52 (Onça Pintada de Volta com Frequência Real & 6 Estruturas Exclusivas nos Terrenos sem Inutilizar Nenhum NPC!)

* **Onça Pintada corrigida (`src/core/loop.js`, `src/systems/state.js`, `src/systems/gameplay.js`, `src/systems/extras.js`):**
  * Cooldown inicial reduzido de `150 s` para **`35 s`** (e `40–55 s` após sair/dormir), intervalo de checagem reduzido de `18 s` para **`8 s`**, chance aumentada de `5%/9%` para **`28%/42%`** e garantia automática após 3 checagens — a Onça nunca mais fica sumida!
  * Adicionado o comando **`/onca`** (ou `/jaguar`) para invocar a Onça Pintada na fazenda quando quiser.
* **6 Estruturas Exclusivas Compráveis diretamente nos Terrenos (`src/data/config.js`, `src/world/countryside.js`, `src/systems/state.js`, `src/ui/shops.js`, `src/systems/gameplay.js`, `src/core/loop.js`):**
  * **Pasto Oeste (Terreno 1):** **🏡 Estufa de Vidro** (`+25%` crescimento e `2x` umidade, somando com o Adubo do Kaio), **🧀 Queijaria Caipira** (`1x Leite → 1x Queijo Mineiro`, ~`R$ 320` no Terminal) e **🌬️ Moinho de Trigo** 3D giratório (`2x Trigo → 1x Pão Caseiro` em lote).
  * **Fazenda Leste (Terreno 2):** **🧺 Feirinha do Quintal** (renda passiva diária + venda rápida a `80%`, mantendo o Terminal CLP como melhor lucro), **🍖 Churrasqueira Caipira** (`Espetinho do Macho 🍢` e `Churrasco Completo 🥩` com buffs fortes) e **🎣 Deck de Pesca do Lago** (`Tilápia 🐟`, `Pacu 🐠`, `Peixe Dourado Raro ✨` e `Bota Velha 🥾`).
  * Nenhum NPC ou mecânica existente foi inutilizado (Kaio continua exclusivo p/ adubo/bomba, Marcelo continua único segurança/vaselina, Onça domada e 402 continuam únicos transportes).

## Melhorias da v53 (Taxa Progressiva nas Lutas do PDF & Correção de Todas as Placas 3D + Placas de Compra de Terreno!)

* **Custo progressivo nas lutas contra o PDF (`src/systems/gameplay.js`, `src/ui/modals.js`):**
  * Cada luta contra o PDF agora custa dinheiro e dobra a cada nível (`getPdfFightCost`): **Luta 1 = R$ 250**, **Luta 2 = R$ 500**, **Luta 3 = R$ 1.000**, **Luta 4 = R$ 2.000** e **Luta 5 / Revanche = R$ 4.000**.
  * Exibição clara da taxa no modal do PDF com validação de saldo antes de iniciar a luta.
* **Todas as placas 3D corrigidas — zero corte por telhado ou poste (`src/world/countryside.js`, `src/core/engine.js`, `src/systems/gameplay.js`, `src/input/controls.js`):**
  * **Placas dos terrenos/lotes (`Moinho`, `Estufa`, `Queijaria`, `Feirinha`, `Churrasqueira`, `Deck de Pesca`):** reconstruídas com **2 postes apoiados por baixo** + moldura de madeira dupla-face — nenhum poste atravessa mais o texto!
  * **Queijaria Caipira & Feirinha do Quintal:** telhado e toldo elevados com folga limpa acima das placas emolduradas (sem cortar o texto ao meio).
  * **Deck de Pesca:** placa agora apoiada em 2 postes firmes sobre o deck (sem flutuar).
  * **Placas 3D de Compra de Terreno (`COMPRAR PASTO OESTE • R$ 3.500` e `COMPRAR FAZENDA LESTE • R$ 8.500`):** posicionadas direto na borda interna do quintal (`x = -33,15` e `x = +33,15`), interativas tanto com a tecla **`E`** quanto clicando/tocando direto na placa!

## Melhorias da v54 (Reformulação Arquitetônica Completa do Sítio de Pau Arcado!)

* **Queijaria e Estufa viradas para o lado certo + fim dos espaços mortos (`src/world/countryside.js`, `src/data/config.js`):**
  * **Pasto Oeste ("Polo Agroindustrial & Laticínios"):** **🏡 Estufa de Vidro (`-48, 12`)** e **🧀 Queijaria Caipira (`-48, 21`)** agora ficam alinhadas lado a lado **viradas para Leste (`+X`)**, olhando diretamente para a nova **Praça da Agroindústria** pavimentada em pedra (`x = -41,8, z = 16,5`), com latões de leite, carroça, lampiões e pomar de frutas fechando o fundo Sul (zero vazio morto na frente!).
  * **🌬️ Moinho de Trigo (`-46,5, -13,0`)** reposicionado entre o Celeiro (que ganhou **Silo Metálico** ao lado) e os 12 canteiros do Oeste, conectado por avenidas de terra batida.
  * **Fazenda Leste ("Polo Comercial, Churrasco & Pesqueiro"):** **🧺 Feirinha do Quintal (`47,5, 18,5`)** virada para **Oeste (`-X`)** diretamente para a nova **Praça da Feirinha** pavimentada; **🍖 Churrasqueira Caipira (`43,5, -22,0`)** ganhou pátio de pedra com **2 mesas de piquenique** na frente; pomar e carroça de entregas preenchendo as bordas.
* **Sítio Principal profissionalizado (`src/world/countryside.js`, `src/systems/extras.js`):**
  * Rede viária conectada ligando a Porteira, Varanda, Poço + Baú (unificados em um **Pátio de Trabalho de pedra**), Cooperativa Rural (com **Silo de Rações** ao lado), todos os currais e as duas expansões.
  * **Largo da Entrada (Canto Sudeste — antes vazio):** agora conta com pátio de pedra, **Carroça Caipira carregada**, **Mesa de Piquenique** e **Pomar de Laranjeiras/Macieiras**, além de **lampiões rurais** nos cruzamentos e marcadores das novas estruturas no **Minimapa 2D**.

## Melhorias da v55 (Zero Flicker no Chão, Texturas 1:1 sem Esticar, Caminhos Perfeitos Borda-com-Borda & Porta da Estufa Corrigida!)

* **Zero Z-fighting / flickering no chão (`src/world/countryside.js`):**
  * Hierarquia de altura limpa e exata: terreno base `y = 0,000`, gramados principal e das expansões exatamente sem sobreposição em **`y = 0,014`**, todas as estradas de terra em **`y = 0,036`** (divididas borda-com-borda em **0 sobreposições** nos cruzamentos!) e todos os pátios de pedra sólidos com topo em **`y = 0,062`**.
  * Adicionados `createWorldTiledPlaneGeo` e `createWorldTiledTopBoxGeo`: **todas as estradas horizontais, verticais e pátios usam UV proporcional 1:1** — zero textura esticada/borrada!
* **Caminhos sem cortes, sem sobras e sem passar sob canteiros ou construções (`src/world/countryside.js`, `src/data/config.js`, `src/systems/gameplay.js`, `src/input/controls.js`):**
  * Eliminados todos os cortes verdes entre o sítio principal e as expansões, removidos caminhos sob os canteiros do Pasto Oeste e sob a Estufa, e ajustado o **Moinho (`-47,5, -15,0`)** e a placa da **Fazenda Leste (`33,15, 12,1`)** no final exato da avenida Sul.
  * Todos os **15 lampiões** e as **carroças** reposicionados com folga limpa fora de estradas e pátios, e registro automático `farmClearRects` impedindo mato/flores/pedras de nascerem em cima de qualquer caminho ou pátio.
* **Porta da Estufa de Vidro sem Z-fighting (`src/world/countryside.js`):**
  * Substituída a chapa branca que flickava na base por uma **moldura vazada 3D com maçaneta** posicionada limpa fora do vidro e acima da base de pedra.

## Melhorias da v56 (Grande Celeiro Walk-In com Cavalos Montáveis, Moinho Reposicionado & Auditoria Completa de Cercas, Trilhas, Árvores e Arbustos!)

* **Grande Celeiro / Estábulo de Cavalos no Pasto Oeste (`src/world/countryside.js`, `src/data/config.js`, `src/systems/state.js`, `src/ui/shops.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/input/controls.js`):**
  * **Moinho de Trigo** retirado da frente do Celeiro e movido para **`(-36,8, 21,6)`** ao lado da Praça da Agroindústria, deixando um pátio amplo e livre na frente das portas do Celeiro!
  * **Celeiro ampliado (`10,4 m × 7,2 m`) e 100% caminhável por dentro**, com portas duplas abertas para fora, piso de madeira, iluminação quente, câmera interna anti-parede e **3 Baias para Cavalos**.
  * **3 Cavalos 3D compráveis e montáveis (`HORSE_CATALOG`):** **Pé de Pano** (`R$ 1.600`, `+42%` vel.), **Relâmpago** (`R$ 2.100`, `+48%` vel.) e **Trovão** (`R$ 2.600`, `+54%` vel.). Aperte **`E`** no Celeiro para comprar/colocar cavalos nas baias, dar carinho, montar ou guardar na baia, e aperte **`R`** para montar/descer no quintal!
* **Correção geral de cercas, trilhas, árvores e arbustos (`src/world/countryside.js`, `src/systems/state.js`):**
  * **Curral das Vacas** movido para `z = -5,4..9,4` (`1,5 m` livre da Avenida Sul) e **Trilha do Lago** movida para `x = 55,4..58,6` (`1,4 m` fora da cerca leste `x = 54`) — **0 cercas em cima de caminhos**.
  * **Avenidas Oeste e Leste simétricas** (`2,6 m` de largura nas duas expansões, conectadas borda-com-borda em `Av. Norte` e `Av. Sul`).
  * **Todas as árvores que estavam dentro do Silo/Largo/Churrasco** movidas para fora das cercas; **todos os arbustos (fixos e aleatórios)** agora filtrados contra **todas as cercas (`farmFenceRects`)**, estradas, pátios e construções.

## Melhorias da v57 (Caminho & Deck de Pesca 100% Simétricos, Sem Trilha do Lago, Estábulo p/ Pets Especiais, Onça 25%/dia & Jacaré Boss Domável Mais Poderoso!)

* **Caminho do Lago & Deck de Pesca 100% simétricos (`src/world/countryside.js`, `src/data/config.js`, `src/systems/extras.js`, `src/systems/gameplay.js`):**
  * **Removida a `Trilha do Lago`** que passava por cima da pedra do lanche do Jessy e cruzava torta no Deck (também removida do Minimapa 2D).
  * **Caminho Leste (`x = 37,6..50,6`) alargado para `3,2 m` (`z = -12,4..-9,2`, centro `z = -10,8`)**, encaixado borda-com-borda no **Deck de Pesca (`3,2 m` de largura, `x = 50,6..56,2`)** e centralizado no vão da cerca (`z = -13,8..-7,8`), com degrau de entrada, cabeços simétricos e placa lateral fora do caminho.
* **Estábulo para Pets Especiais — Onça Domada & Jacaré Domado (`src/ui/shops.js`, `src/world/countryside.js`, `src/systems/gameplay.js`, `src/systems/state.js`, `src/core/loop.js`, `src/input/controls.js`):**
  * O Grande Celeiro agora funciona como **Estábulo & Pets Especiais**, com **tapete aconchegante para a Onça** e **tanquinho de água para o Jacaré** dentro do celeiro (recuperando HP automaticamente enquanto descansam!).
  * Pelo modal do Estábulo (**`E`**), você pode **Guardar no Estábulo**, **Soltar no Quintal** ou **Montar** tanto a Onça quanto o Jacaré (além das 3 baias de cavalos).
* **Balanceamento de Chefes & Raridade (`src/core/loop.js`, `src/systems/gameplay.js`, `src/systems/state.js`):**
  * **🐆 Onça Pintada (mais rara e mais forte):** sorteio único de **25% de chance por dia**; vida aumentada para **`220 HP`**, velocidade maior (`5,4`), **Salto da Onça** (`lunge`) e garrada de **`30 HP`** (recompensa aumentada para `+R$ 120`).
  * **🐊 Jacaré do Lago (mais poderoso que a Onça & DOMÁVEL!):** fica na dele no lago (só ataca se você invadir a água/margem `< 8,4 m` ou atacá-lo primeiro); **`360 HP` com escamas blindadas (-20% dano recebido)**, barra de chefe própria no HUD, **Bote na Água** e mordida brutal de **`38 HP`**. Ao derrotar (`+R$ 180`), ele fica atordoado na margem para **domar com `E`**, virando um pet tanque (`180 HP`, mordida de `34 HP` contra onças invasoras e montável com `R` nadando sem perder velocidade!).

## Melhorias da v58 (Interface Limpa Sem Subtítulos/Redundâncias, Seletor de Quantidade em Todas as Lojas, Estábulo Ampliado p/ Mais Animais & Trilhos 100% Simétricos Sem Flicker!)

* **Interface limpa, sem subtítulos redundantes e sem spam de notificações (`src/systems/state.js`, `src/world/countryside.js`, `src/ui/shops.js`, `src/ui/modals.js`, `src/systems/gameplay.js`, `src/core/loop.js`):**
  * Barras de chefe simplificadas para **`🐆 ONÇA`** e **`🐊 JACARÉ`**, **sem subtítulo**.
  * Placa do celeiro simplificada para **`ESTÁBULO`** (sem subtítulo) e demais placas 3D do sítio limpas de instruções repetitivas.
  * Textos exagerados, avisos duplicados (`showDayBanner` + `showToast`) e descrições longas reduzidos ao essencial em todas as lojas, prompts e notificações.
* **Seletor de quantidade em todas as lojas (`src/ui/modals.js`, `src/ui/shops.js`):**
  * Adicionado o controle reutilizável `createShopQtyControl` (**`−`** `[quantidade]` **`+`** + **`Comprar R$ Total`** atualizado ao vivo) em **Sementes** e **Animais** (Cooperativa Rural), **Baldes** (Estação CLP), **Bombas, Adubo NPK e Super-Adubo** (Kaio), **Vaselina** (Marcelo) e **Balas** (PH).
* **Estábulo ampliado + mais espaço para animais (`src/world/countryside.js`, `src/data/config.js`, `src/systems/state.js`, `src/systems/gameplay.js`, `src/core/loop.js`):**
  * Estábulo aumentado de `10,4 m × 7,2 m` para **`14,0 m × 9,6 m`** com vão de entrada mais largo (`4,6 m`), **4 Baias de Cavalos** (incluindo o novo **Caramelo**, Quarto de Milha `+58%` vel.) e alas amplas para a Onça e o Jacaré.
  * Capacidade de animais aumentada de `6 / 11 / 16` para **`8 / 16 / 24 animais`** (`8 + landLevel * 8`).
* **Trilhos 100% simétricos e sem flicker (`src/world/etec.js`, `src/world/terminal.js`):**
  * **Estação Botujuru:** camadas Y rigorosamente separadas (aterros `3,22` < brita `3,25..3,45` = deck da ponte `3,11..3,45` encaixado borda-a-borda < dormentes `3,455..3,535` < trilhos `3,535..3,675`), vigas laterais fora do deck, pilares abaixo do deck e postes simétricos a cada `28 m`.
  * **Estação Campo Limpo Paulista:** brita centralizada exata em `x = 26,9` (ponto médio das duas vias `25,0` e `28,8`), camadas Y separadas (`0,015..0,155` → `0,155..0,235` → `0,235..0,375`), dormentes a cada `1,40 m` em todos os `220 m` e postes simétricos a cada `20 m`.

## Melhorias da v59 (Rebalanceamento Geral de Progressão, Economia, Pesca & Combate!)

* **Progressão real nas sementes especiais (`src/systems/state.js`, `src/systems/inventory.js`, `src/ui/shops.js`):**
  * **Alface Guloso** desbloqueia ao comprar o **Pasto Oeste** ou conquistar o título **Homem Guloso** (Félix).
  * **Alface Dourado** desbloqueia ao comprar a **Fazenda Leste** ou atingir **⭐ Reputação 6** — valorizando todas as 8 culturas iniciais e intermediárias!
* **Receitas e estruturas 100% lucrativas + Animais valorizados (`src/data/config.js`):**
  * **Animais:** **Leite Fresco** (`R$ 130 → R$ 195`), **Lã de Ovelha** (`R$ 72 → R$ 145`) e **Trufa da Roça** (`R$ 115 → R$ 210`), reduzindo o retorno dos animais para ~3 dias.
  * **Cozinha & Estruturas (fim do prejuízo!):** **Pão Caseiro** (`R$ 95 → R$ 195`, lucro `+35%` no Fogão e **`+103%`** no Moinho), **Queijo Mineiro** (`R$ 320 → R$ 390`, `+100%`), **Vitamina** (`R$ 420`, `+46%`), **Risoto de Trufa** (`R$ 660`, `+44%`), **Espetinho do Macho** (`R$ 290 → R$ 580`, `+43%`) e **Churrasco Completo** (`R$ 580 → R$ 740`, `+51%`).
* **Deck de Pesca balanceado (`src/systems/state.js`, `src/systems/gameplay.js`):**
  * Cooldown ajustado para **`8,0 s`**, limite de **`10 pescas por dia`** (renovado ao amanhecer) e preços/chances ajustados (**Tilápia R$ 115**, **Pacu R$ 210**, **Peixe Dourado R$ 480**), mantendo a pesca muito boa sem quebrar o late-game.
* **Cooldown real nas Enxadas (`420 ms`) (`src/systems/gameplay.js`, `src/core/loop.js`):**
  * Adicionado `consumeHoeAttackCooldown()` (`420 ms`) nos golpes de enxada contra Onça, Jacaré, Filipe e PDF (impedindo spam-click instantâneo), acompanhado de cadência justa nos ataques da Onça (`1,55 s`) e do Jacaré (`1,70 s`).
* **Preservados intactos:** custos progressivos das lutas do PDF (`R$ 250 → R$ 4.000`) e preços dos canteiros das expansões mantidos exatamente como na v58.

## Melhorias da v60 (Lojas Simétricas de Armaduras & Enxadas em Frente ao Sítio + Slots de Armadura Estilo Minecraft no Inventário!)

* **Duas Lojas Simétricas em Frente ao Sítio (`src/world/countryside.js`, `src/systems/gameplay.js`, `src/ui/shops.js`, `src/core/loop.js`, `src/systems/extras.js`):**
  * Posicionadas simetricamente em relação à pista de saída (`x = 12,5`) do outro lado da Estrada do Garcia (`z = 56,2`), cada uma com pátio de pedra conectado borda-a-borda à estrada e placa limpa sem subtítulo:
    * **Esquerda (`x = 1,5, z = 56,2`):** **🛡️ Loja de Armaduras** (manequins 3D e bigorna), vendendo **4 tiers de armadura** (**Couro**, **Ferro**, **Ouro** e **Diamante**) em 4 peças cada (**Capacete**, **Peitoral**, **Calça** e **Botas**).
    * **Direita (`x = 23,5, z = 56,2`):** **⛏️ Loja de Enxadas** (suporte 3D de enxadas e rebolo), recebendo todas as Enxadas Especiais que foram **removidas da Loja da Estação CLP**.
  * Limite sul do sítio expandido (`maxZ = 64,0`) com área limpa de matos/arbustos/pedras e ambas as lojas visíveis no Minimapa 2D.
* **Slots de Armadura Estilo Minecraft no Inventário + Bônus de Vida Máxima + Visual 3D (`src/data/config.js`, `src/systems/state.js`, `src/systems/inventory.js`, `src/entities/player.js`, `styles/tabua.css`):**
  * **4 slots de armadura** (**Capacete**, **Peitoral**, **Calça** e **Botas**) no topo do Inventário (`I`) ao lado do cartão de status do Alyffer, com clique, arrastar-e-soltar, **Shift+Clique** para equipar/desequipar e botão rápido **`🛡️ Equipar`** no inspetor.
  * Cada peça aumenta a **Vida Máxima** (`100 HP` base até **`395 HP`** com set completo de Diamante!) e aparece renderizada em **3D no personagem** (substituindo o chapéu quando estiver de capacete).

## Melhorias da v61 (Cenoura & Itens 3D Reformulados, Chão da Passarela Corrigido, Escrivaninha Invertida c/ Cadeira & Terminal CLP 100% Simétrico!)

* **Cenoura e Todos os Itens 3D na Mão Reformulados (`src/entities/player.js`):**
  * **Cenoura:** substituído o cone verde com cara de casquinha de sorvete por uma raiz laranja segmentada com ombro arredondado, sulcos sutis e **5 ramos folhosos verdes abertos em leque**.
  * **Outros itens feios/genéricos melhorados:** novos modelos 3D dedicados para **Morango** (sementinhas + coroa de folhas), **Tomate** (cálice estrelado), **Alfaces** (roseta de folhas em camadas), **Milho** (anéis de grãos + palhas abraçando), **Trigo** (5 hastes com espigas cheias), **Queijo Mineiro** (roda fatiada), **Peixes** (corpo, cauda bifurcada, barbatana e olhos), **Espetinho**, **Churrasco na tábua**, **Lã**, **Trufa**, **Bota Velha** e **Armadura na mão**.
* **Chão da Passarela de Botujuru Limpo (`src/world/etec.js`):**
  * Coberturas e vigas azuis das Plataformas 1 e 2 encurtadas para começar em `x = 10,4` (folga da passarela `x = 10,2`) e niveladas abaixo do piso da passarela (`topo 8,23 < 8,40`), eliminando totalmente o telhado metálico que atravessava o chão.
* **Escrivaninha da Casa do Alyffer Invertida e com Cadeira (`src/world/house.js`):**
  * Escrivaninha invertida 180° (`rotation.y = Math.PI`) e encostada limpa na divisória do quarto com frente voltada para o ambiente, mochila reposicionada fora da perna de metal, adicionados mousepad, mouse, luminária e **Cadeira de Estudo giratória**.
* **Terminal CLP 100% Simétrico & Tendas na Plataforma (`src/world/terminal.js`, `src/systems/gameplay.js`, `src/systems/extras.js`):**
  * **Removida a rampinha sul** — agora há **uma única rampa larga central** (`10,0 m`, `z = -6,0..+4,0`, eixo `z = -1,0`) ladeada por dois guarda-corpos iguais de `18,0 m`.
  * **Tenda de Vendas de Alimentos (`13,2, 0,95, -9,0`)**, **Tenda de Pastel & Caldo de Cana (`13,2, 0,95, +7,0`)** e **Loja da Estação CLP (`13,2, 0,95, +13,0`, sem enxadas decorativas)** alinhadas na plataforma da estação viradas para Leste (`+X`).
  * Praça principal, cobertura, colunas, bancos, guarita, painel do 402, ônibus oeste, pilares da estação, LEDs, placa e trem todos alinhados simetricamente no eixo `z = -1,0`.

## Melhorias da v62 (Evento Incêndio no Laboratório 15, 2 Extintores no Corredor, NPC Lucia da FATEC Animada & Comando `/event fire15`!)

* **Evento Incêndio no Lab. Info 15 (`src/world/etec.js`, `src/systems/gameplay.js`, `src/systems/state.js`, `src/core/loop.js`, `src/core/audio.js`):**
  * **Chance diária (~28%)** ao entrar na ETECAMP de o **Laboratório 15** começar a pegar fogo (5 focos de chamas 3D animados com fumaça subindo, faíscas, luz alaranjada piscando, som de alarme e barra `🔥 INCÊNDIO • LAB 15` no topo).
  * **2 Extintores de Incêndio no corredor da escola:** montados nas paredes do corredor principal (`x = +4,36, z = -17,5` em frente ao Lab. 15 e `x = -4,36, z = +8,5` próximo ao Lab. Química) com placa vermelha `EXTINTOR` e cilindro 3D removível.
  * Pegue o extintor com **`E`** (modelo 3D na mão em 1ª e 3ª pessoa) e aperte **`E`** ou **clique** no Lab. 15 para disparar jato de espuma branca com som pressurizado até zerar os 5 focos.
* **NPC Lucia (FATEC) com Animação Completa de Entrega do Cartão (`src/world/etec.js`, `src/core/loop.js`, `src/systems/inventory.js`, `src/entities/player.js`):**
  * Ao apagar o fogo, **Lucia** (senhora de meia-idade, cabelo bob preto pintado, vestido vermelho, óculos arredondados e olhos marrom) entra andando pela porta do Lab. 15 até você, acena agradecendo, estende o braço direito com o **Cartão de Visita da FATEC** na mão e entrega o cartão animado + **`R$ 150,00`**, depois acena e vai embora.
  * Novo item colecionável **`🪪 Cartão de Visita da FATEC`** (`cartao_fatec`, renderizado em 3D na mão) guardado no Inventário como futura conquista.
* **Novo comando `/event fire15` (`src/systems/extras.js`):**
  * Digitar **`/event fire15`** na barra de comandos (`/`) dispara o incêndio no Laboratório 15 imediatamente (e leva você ao corredor perto do Lab. 15 caso não esteja dentro da escola).

## Melhorias da v63 (Extintor Livre a Qualquer Hora, Jato 3D de Espuma Animado, Extinção Direcionada no Fogo & Diálogo da Lucia sobre FATEC vs Gamescom!)

* **Extintor liberado a qualquer momento (`src/systems/gameplay.js`):**
  * Os **2 extintores do corredor** da ETECAMP agora podem ser pegos (e devolvidos ao suporte vazio com `E`) **a qualquer hora**, mesmo fora do evento de incêndio, e permanecem na mochila para borrifar espuma onde quiser!
* **Animação de jato de espuma 3D + segurar para borrifar contínuo (`src/entities/player.js`, `src/core/loop.js`, `src/input/controls.js`, `src/systems/gameplay.js`):**
  * Adicionado **cone de jato pressurizado 3D** acoplado ao bico do extintor + **nuvens 3D volumétricas de espuma** (`extinguisherFoamPuffs`) que saem na direção da mira, expandem e dissipam no ar.
  * Pose dedicada de duas mãos com vibração pressurizada em 3ª pessoa e tremor do extintor em 1ª pessoa; segure **`E`**, **Clique** ou o botão **Agir** para jato contínuo.
* **Extinção 100% direcionada no fogo (`src/systems/gameplay.js`):**
  * O extintor agora apaga **somente os focos de fogo dentro do cone direcionado do jato** (`~17°` a partir do bico em 1ª pessoa pela mira central e em 3ª pessoa pela direção do corpo/clique).
* **Diálogo da Lucia atualizado (`src/core/loop.js`, `src/core/audio.js`, `src/systems/inventory.js`):**
  * Lucia agradece e afirma que **o passeio para a FATEC é algo incrível e muito melhor que ir para a Gamescom**, entregando o Cartão de Visita da FATEC + **`R$ 150,00`** com duração estendida do aviso para leitura confortável.

## Melhorias da v64 (Troca do Cartão da FATEC com o Professor Marcelo por 3x Vaselina!)

* **Troca do Cartão da FATEC com o Professor Marcelo (`src/ui/modals.js`, `src/systems/inventory.js`):**
  * Ao falar com o **Professor Marcelo** tendo o **`🪪 Cartão de Visita da FATEC`** na mochila, aparece a opção destacada **`Trocar Cartão da FATEC`** (**`+3 🧴`**).
  * Ao trocar, o cartão é entregue ao Marcelo, ele responde dizendo que **gosta muito de ir para a FATEC** e te entrega **3 frascos de Vaselina** na hora (mantendo a flag `hasFatecCard` salva para a conquista futura).

## Melhorias da v65 (Portas 3D de Entrada/Saída na Escola, Saída do Estacionamento Liberada, Sala de Automação Virada & NPC Silvio Santos!)

* **Portas 3D de Entrada e Saída dentro da ETECAMP + Saída do Estacionamento corrigida (`src/world/etec.js`):**
  * Instaladas **3 portas duplas escolares 3D** com batente metálico, visores de vidro, barra antipânico branca e placas (`ENTRADA / SAÍDA`, `SAÍDA • FUNDOS`, `ESTACIONAMENTO`) em frente aos 3 tapetes de saída do corredor.
  * Removida a fileira de armários em `(4,5, 61,5)` que bloqueava a saída do estacionamento.
* **Sala de Automação virada para o outro lado (`src/world/etec.js`, `src/systems/gameplay.js`):**
  * A porta aberta de `4,2 m` da **Sala de Automação** agora fica na **parede Sul (`z = -14,5`)**, voltada diretamente para a Quadra/pátio frontal (com placa `SALA DE AUTOMAÇÃO` acima da entrada), com bancadas, esteira, painéis CLP e braço robótico reorganizados por dentro.
* **NPC Silvio Santos no canto ao lado da Sala de Automação (`src/world/etec.js`, `src/core/loop.js`, `src/systems/gameplay.js`, `src/ui/modals.js`, `src/core/engine.js`, `src/systems/extras.js`):**
  * Posicionado em **`(-14,8, 0,12, -27,2)`**, bem no canto entre a parede leste da Sala de Automação e o muro norte da escola, usando o visual clássico de programa (**terno azul-marinho, camisa branca, gravata vermelha, microfone quadrado no peito, topete grisalho e sorrisão largo**).
  * Fala apenas **`"Posso perguntar?"`** e **`"Maa hooiiii!"`** e, às vezes quando você se aproxima, acena e **joga notas de dinheiro 3D voando** (cada nota coletada rende `R$ 10` a `R$ 25` na hora!).

## Melhorias da v66 (Sala de Automação Reformulada Sem Bugs + Silvio Santos Escondido e Balanceado!)

* **Sala de Automação completamente corrigida (`src/world/etec.js`, `src/systems/gameplay.js`):**
  * **Zero Z-fighting / sobreposição:** paredes construídas borda-a-borda com pilastras metálicas nos 4 cantos, verga exata (`4,20 m`) com batente metálico na porta Sul, placa de face única emoldurada (`SALA DE AUTOMAÇÃO`), janelas industriais e faixa vermelha CPS no teto + iluminação interna.
  * **Piso corrigido (`getFloorYAt = 0,22`):** os pés do jogador não afundam mais no chão da sala, com soleira metálica na entrada.
  * **Equipamentos internos arrumados:** arco óptico da esteira agora é **vazado em U** (as caixas passam por baixo sem atravessar parede), farolete montado em mastro firme (sem flutuar), braço robótico encaixado sem vão no pedestal e bancadas com pés e osciloscópios voltados para dentro.
* **Silvio Santos balanceado e escondido (`src/world/etec.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/ui/modals.js`, `src/systems/extras.js`):**
  * **Removida a placa/balão de nome** acima da cabeça e o marcador no Minimapa 2D para deixá-lo bem escondido no canto.
  * **Dinheiro bem reduzido:** joga apenas **1 a 2 notas** de **`R$ 2` a `R$ 10`**, com chance reduzida (`28%`) e cooldown longo (`28–44 s`), respeitando o cooldown também no diálogo.

## Melhorias da v67 (Célula Robótica de Automação Corrigida, Sem Rio/Rua Sobre os Trilhos & Estação Campo Limpo Estilo Botujuru c/ Plataforma 2 p/ Várzea/Jundiaí!)

* **Máquina da Sala de Automação corrigida (`src/world/etec.js`, `src/core/engine.js`, `src/core/loop.js`):**
  * **Braço robótico 6-eixos articulado de verdade** (pivôs reais no ombro `etecRobotArm` e no cotovelo `etecRobotForearm` — nada desencaixado!) fazendo movimento *pick-and-place* suave entre a **Esteira (`x = -27,4`)** e a **Mesa/Palete de Inspeção (`x = -21,7`)**.
  * **Esteira industrial completa:** pés com sapatas no piso, roletes nas pontas, guias laterais, motor azul, **portal óptico apoiado no chão por fora da esteira** e torre luminosa 3 cores.
* **Rio e rua cortando os trilhos removidos no Terminal CLP (`src/world/terminal.js`):**
  * Removidos o **Rio Jundiaí**, as muretas de ponte/viaduto, o trecho da avenida sobre os trilhos, o carro avulso do lado leste e o poste que atravessava a bilheteria — a Av. Alfried Krupp agora encerra limpa com guia em `x = 19,6`, deixando a ferrovia 100% livre.
* **Estação Campo Limpo Paulista igual à de Botujuru (`src/world/terminal.js`, `src/systems/gameplay.js`, `src/core/loop.js`, `src/systems/extras.js`):**
  * **Plataforma 2 (Leste, `x = 32,3..41,5`)** completa com cobertura, pilares, LEDs, bancos, faixa tátil amarela, placa **`PLATAFORMA 2 • CAMPO LIMPO PTA / Sentido Várzea Paulista • Jundiaí`** e **2º Trem 7-Rubi (`VÁRZEA • JUNDIAÍ`)** interativo na Via 2 (`x = 28,8`).
  * **Passarela Elevada 100% caminhável (`y = 5,45`) + Escadas nos dois lados (`18 degraus` em cada plataforma)** com guarda-corpos de vidro sólidos, placas direcionais, postes centrais em T entre as vias e suporte completo no Minimapa 2D.

## Melhorias da v68 (Sem Placas de Passarela, Trens na Direção Certa & Telhado da Passarela de Campo Limpo Corrigido!)

* **Placas de passarela removidas (`src/world/etec.js`, `src/world/terminal.js`):**
  * Removidas as placas `PASSARELA ↗` tanto em **Botujuru** quanto nos dois lados das escadas de **Campo Limpo Paulista**, deixando a entrada das escadas 100% livre.
* **Trens na direção certa com iluminação real dianteira/traseira (`src/core/engine.js`):**
  * Atualizado `createTrain7RubiModel`: a **cabine dianteira** (sentido de viagem) agora exibe **faróis duplos brancos acesos + letreiro LED frontal âmbar**, enquanto a **cabine traseira** exibe **lanternas duplas vermelhas acesas** — diferenciando imediatamente os sentidos opostos (**Botujuru / Barra Funda** vs **Várzea Paulista / Jundiaí**).
* **Telhado da passarela de Campo Limpo corrigido (`src/world/terminal.js`, `src/core/engine.js`, `src/core/loop.js`):**
  * Cobertura elevada para **`3,55 m` de pé-direito** (`y = 9,00`, sem bater no chapéu), com forro branco, telha ondulada, testeira azul nos 4 lados, vigas transversais, LEDs e **10 montantes simétricos** sobre o deck (sem encostar no telhado da casinha histórica, movida para `z = -21,2`).
  * Em 3ª pessoa, o teto (`termOverpassRoofGroup`) oculta suavemente enquanto você atravessa a passarela para nunca cortar o personagem nem bloquear a câmera.
