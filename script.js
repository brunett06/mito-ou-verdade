/* ==========================================================
 *  MITO OU VERDADE — lógica do jogo
 * ========================================================== */

// ---------- CONFIGURAÇÕES (pode mudar à vontade) ----------
// Mensagem mostrada quando o visitante acerta. Deixe "" para não mostrar nada.
const MENSAGEM_PREMIO = "Pode pegar seu docinho! 🍬";
// Duração da roleta em milissegundos (4000 a 5000 fica bom).
const DURACAO_ROLETA = 4600;
// Volume dos sons: 1 = normal; aumente (até 3) se ficar baixo no stand. O ajuste fino fica na engrenagem.
const VOLUME_MAXIMO = 1;
// Quantidade de fatias da roleta (número par).
const FATIAS = 8;
// ----------------------------------------------------------

const CHAVE_STORAGE = "mitoOuVerdade.v1";
const ANGULO_FATIA = 360 / FATIAS;
const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (id) => document.getElementById(id);

// ================= ESTADO / ARMAZENAMENTO =================
const estadoPadrao = () => ({ visitantes: 0, acertos: 0, usos: {}, usadas: [], som: true, volume: 1 });
let estado = estadoPadrao();
let storageOk = true;

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE);
    if (bruto) {
      const salvo = JSON.parse(bruto);
      estado = Object.assign(estadoPadrao(), salvo);
      if (!Array.isArray(estado.usadas)) estado.usadas = [];
      if (typeof estado.usos !== "object" || estado.usos === null) estado.usos = {};
    }
  } catch (e) {
    storageOk = false;
  }
  salvar(); // testa se dá para gravar
}

function salvar() {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado));
    storageOk = true;
  } catch (e) {
    storageOk = false;
  }
  $("avisoStorage").hidden = storageOk;
}

// ================= PLACAR =================
function atualizarPlacar(animar) {
  const pct = estado.visitantes ? Math.round((estado.acertos / estado.visitantes) * 100) : 0;
  $("pVisitantes").textContent = estado.visitantes;
  $("pAcertos").textContent = estado.acertos;
  $("pPercent").textContent = pct + "%";
  if (animar) {
    ["pVisitantes", "pAcertos", "pPercent"].forEach((id) => {
      const el = $(id);
      el.classList.remove("pulsa");
      void el.offsetWidth;
      el.classList.add("pulsa");
    });
  }
}

// ================= TELAS =================
let telaAtual = "telaGrade";
function mostrarTela(id) {
  document.querySelectorAll(".tela").forEach((t) => t.classList.toggle("ativa", t.id === id));
  telaAtual = id;
  const tela = $(id);
  tela.scrollTop = 0;
}

const corNivel = (nome) => (NIVEIS.find((n) => n.nome === nome) || { cor: "#3f8cff" }).cor;
const doisDigitos = (n) => "#" + String(n).padStart(2, "0");

// ================= 1. GRADE =================
function montarGrade() {
  const grade = $("grade");
  grade.innerHTML = "";
  const nomesNiveis = NIVEIS.map((n) => n.nome);
  // níveis que aparecerem nas perguntas mas não estiverem em NIVEIS vão no final
  PERGUNTAS.forEach((p) => { if (!nomesNiveis.includes(p.nivel)) nomesNiveis.push(p.nivel); });

  nomesNiveis.forEach((nome) => {
    const cartas = PERGUNTAS.filter((p) => p.nivel === nome);
    if (!cartas.length) return;
    const bloco = document.createElement("div");
    bloco.className = "nivel";
    bloco.style.setProperty("--cor", corNivel(nome));
    bloco.innerHTML = `<h3><span class="etiqueta" style="--cor:${corNivel(nome)}">${nome}</span></h3><div class="cartas"></div>`;
    const lista = bloco.querySelector(".cartas");
    lista.style.setProperty("--n", Math.min(cartas.length, 12)); // até 12 por linha; se tiver mais, quebra

    cartas.forEach((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn-carta";
      b.dataset.numero = p.numero;
      b.textContent = String(p.numero).padStart(2, "0");
      b.setAttribute("aria-label", `Carta ${p.numero}, nível ${p.nivel}`);
      b.addEventListener("click", () => abrirPergunta(p.numero));
      lista.appendChild(b);
    });
    grade.appendChild(bloco);
  });
  marcarUsadas();
}

function marcarUsadas() {
  document.querySelectorAll(".btn-carta").forEach((b) => {
    const usada = estado.usadas.includes(Number(b.dataset.numero));
    b.classList.toggle("usada", usada);
    b.title = usada ? "Carta já usada (pode escolher de novo)" : "";
  });
}

// ================= 2. PERGUNTA =================
let cartaAtual = null;
let palpiteAtual = null;

function abrirPergunta(numero) {
  cartaAtual = PERGUNTAS.find((p) => p.numero === numero);
  if (!cartaAtual) return;
  garantirAudio();
  $("qNumero").textContent = doisDigitos(cartaAtual.numero);
  const et = $("qNivel");
  et.textContent = cartaAtual.nivel;
  et.style.setProperty("--cor", corNivel(cartaAtual.nivel));
  $("qAfirmacao").textContent = cartaAtual.afirmacao;
  // Afirmações longas ganham fonte menor para caber na tela.
  const tam = cartaAtual.afirmacao.length;
  $("qAfirmacao").classList.toggle("longa", tam > 70 && tam <= 130);
  $("qAfirmacao").classList.toggle("muito-longa", tam > 130);
  mostrarTela("telaPergunta");
}

function responder(palpite) {
  if (telaAtual !== "telaPergunta" || !cartaAtual) return;
  garantirAudio();
  palpiteAtual = palpite;
  const btn = palpite === "MITO" ? $("btnMito") : $("btnVerdade");
  btn.classList.add("apertado");
  setTimeout(() => btn.classList.remove("apertado"), 150);
  iniciarRoleta();
}

// ================= 3. ROLETA =================
const NS = "http://www.w3.org/2000/svg";
const RAIO = 225;
let rotacao = 0;           // rotação atual da roleta (graus)
let animacao = null;       // { inicio, de, para, raf }
let fatiaVencedora = -1;

function pontoNoAngulo(graus, r) {
  const rad = (graus * Math.PI) / 180;
  return [r * Math.sin(rad), -r * Math.cos(rad)]; // 0° = topo, sentido horário
}

// Fatias pares = MITO, ímpares = VERDADE
const valorFatia = (i) => (i % 2 === 0 ? "MITO" : "VERDADE");

function montarRoleta() {
  const giro = $("roletaGiro");
  for (let i = 0; i < FATIAS; i++) {
    const a0 = i * ANGULO_FATIA, a1 = a0 + ANGULO_FATIA;
    const [x0, y0] = pontoNoAngulo(a0, RAIO);
    const [x1, y1] = pontoNoAngulo(a1, RAIO);
    const valor = valorFatia(i);
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "fatia");
    g.dataset.indice = i;
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", `M0 0 L${x0.toFixed(2)} ${y0.toFixed(2)} A${RAIO} ${RAIO} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`);
    path.setAttribute("fill", valor === "MITO" ? "url(#gMito)" : "url(#gVerdade)");
    path.setAttribute("stroke", "#ffe9a6");
    path.setAttribute("stroke-width", "2");
    g.appendChild(path);
    const texto = document.createElementNS(NS, "text");
    texto.setAttribute("class", "fatia-texto " + valor.toLowerCase());
    // texto ao longo do raio, lendo de dentro para fora
    texto.setAttribute("transform", `rotate(${a0 + ANGULO_FATIA / 2}) translate(0 ${-RAIO * 0.6}) rotate(-90)`);
    texto.textContent = valor;
    g.appendChild(texto);
    giro.appendChild(g);
  }
  // luzinhas na borda dourada
  const luzes = $("roletaLuzes");
  const qtd = FATIAS * 2;
  for (let i = 0; i < qtd; i++) {
    const [x, y] = pontoNoAngulo((360 / qtd) * i + 360 / qtd / 2, 236.5);
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", x.toFixed(2));
    c.setAttribute("cy", y.toFixed(2));
    c.setAttribute("r", "5.5");
    c.setAttribute("class", "luz" + (i % 2 ? " b" : ""));
    luzes.appendChild(c);
  }
  aplicarRotacao(0);
}

function aplicarRotacao(graus) {
  $("roletaGiro").setAttribute("transform", `rotate(${graus})`);
}

/* Calcula a rotação final para o ponteiro (no topo) parar numa fatia
 * da resposta correta. Um ponto da roleta no ângulo "a" vai para a+R
 * depois de girar R graus; queremos a + R ≡ 0 (mod 360). */
function calcularRotacaoFinal(rotacaoAtual, resposta, voltas) {
  const candidatas = [];
  for (let i = 0; i < FATIAS; i++) if (valorFatia(i) === resposta) candidatas.push(i);
  const indice = candidatas[Math.floor(Math.random() * candidatas.length)];
  const folga = ANGULO_FATIA * 0.32; // não para exatamente no meio, fica mais natural
  const alvo = indice * ANGULO_FATIA + ANGULO_FATIA / 2 + (Math.random() * 2 - 1) * folga;
  const atual = ((rotacaoAtual % 360) + 360) % 360;
  const delta = (((-alvo - atual) % 360) + 360) % 360;
  return { final: rotacaoAtual + voltas * 360 + delta, indice };
}

// qual fatia está sob o ponteiro numa rotação qualquer
function fatiaNoPonteiro(r) {
  const a = (((-r) % 360) + 360) % 360;
  return Math.floor(a / ANGULO_FATIA) % FATIAS;
}

const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

function iniciarRoleta() {
  $("rNumero").textContent = doisDigitos(cartaAtual.numero);
  const palp = $("rPalpite");
  palp.textContent = palpiteAtual;
  palp.className = "palpite " + palpiteAtual.toLowerCase();
  document.querySelectorAll(".fatia.vencedora").forEach((f) => f.classList.remove("vencedora"));

  rotacao = ((rotacao % 360) + 360) % 360;
  aplicarRotacao(rotacao);
  const voltas = movimentoReduzido ? 1 : 6 + Math.floor(Math.random() * 2);
  const { final, indice } = calcularRotacaoFinal(rotacao, cartaAtual.resposta, voltas);
  fatiaVencedora = indice;
  const duracao = movimentoReduzido ? 1500 : DURACAO_ROLETA + Math.random() * 400 - 200;

  mostrarTela("telaRoleta");
  $("roleta").classList.add("girando");

  let ultimaFatia = fatiaNoPonteiro(rotacao);
  let ultimoTique = 0;
  const de = rotacao;
  animacao = { de, para: final, inicio: null, raf: 0 };

  const passo = (agora) => {
    if (!animacao) return;
    if (animacao.inicio === null) animacao.inicio = agora;
    const t = Math.min(1, (agora - animacao.inicio) / duracao);
    rotacao = de + (final - de) * easeOutQuart(t);
    aplicarRotacao(rotacao);
    const f = fatiaNoPonteiro(rotacao);
    if (f !== ultimaFatia) {
      ultimaFatia = f;
      if (agora - ultimoTique > 35) { // evita metralhadora de som no começo
        ultimoTique = agora;
        somTique();
        const p = $("ponteiro");
        p.classList.remove("tique");
        void p.getBoundingClientRect();
        p.classList.add("tique");
      }
    }
    if (t < 1) animacao.raf = requestAnimationFrame(passo);
    else terminarRoleta(false);
  };
  animacao.raf = requestAnimationFrame(passo);
}

function pararAnimacao() {
  if (animacao) cancelAnimationFrame(animacao.raf);
  animacao = null;
  $("roleta").classList.remove("girando");
}

let timerResultado = 0;
function terminarRoleta(pulou) {
  if (!animacao) return;
  const final = animacao.para;
  pararAnimacao();
  rotacao = final;
  aplicarRotacao(rotacao);
  const fatia = document.querySelector(`.fatia[data-indice="${fatiaVencedora}"]`);
  if (fatia) fatia.classList.add("vencedora");
  clearTimeout(timerResultado);
  timerResultado = setTimeout(mostrarResultado, pulou ? 150 : 700);
}

function pularRoleta() {
  if (telaAtual === "telaRoleta" && animacao) terminarRoleta(true);
}

// ================= 4. RESULTADO =================
function mostrarResultado() {
  const acertou = palpiteAtual === cartaAtual.resposta;
  // placar
  estado.visitantes++;
  if (acertou) estado.acertos++;
  estado.usos[cartaAtual.numero] = (estado.usos[cartaAtual.numero] || 0) + 1;
  if (!estado.usadas.includes(cartaAtual.numero)) estado.usadas.push(cartaAtual.numero);
  salvar();
  atualizarPlacar(true);
  marcarUsadas();

  const v = $("veredito");
  v.textContent = acertou ? "ACERTOU!" : "ERROU!";
  v.className = "veredito " + (acertou ? "acertou" : "errou");

  const premio = $("premio");
  premio.hidden = !(acertou && MENSAGEM_PREMIO.trim());
  premio.textContent = MENSAGEM_PREMIO;

  const resp = cartaAtual.resposta;
  $("respostaCerta").innerHTML = `É <span class="${resp.toLowerCase()}">${resp}</span>!`;

  $("eNumero").textContent = doisDigitos(cartaAtual.numero);
  $("eAfirmacao").textContent = "“" + cartaAtual.afirmacao + "”";
  $("eExplicacao").textContent = cartaAtual.explicacao;

  const temExemplo = Boolean(cartaAtual.exemplo && cartaAtual.exemplo.trim());
  $("blocoExemplo").hidden = !temExemplo;
  if (temExemplo) $("eExemplo").innerHTML = destacarCodigo(cartaAtual.exemplo);

  const temCuriosidade = Boolean(cartaAtual.curiosidade && cartaAtual.curiosidade.trim());
  $("blocoCuriosidade").hidden = !temCuriosidade;
  if (temCuriosidade) $("eCuriosidade").textContent = cartaAtual.curiosidade;

  mostrarTela("telaResultado");
  ajustarTextoResultado();

  if (acertou) {
    somVitoria();
    soltarConfete();
  } else {
    somBuzzer();
    if (!movimentoReduzido) {
      const app = $("app");
      app.classList.remove("treme");
      void app.offsetWidth;
      app.classList.add("treme");
    }
  }
}

/* Deixa a explicação com a MAIOR letra possível sem passar da tela:
 * começa grande e vai diminuindo até caber. */
function ajustarTextoResultado() {
  const tela = $("telaResultado");
  const cartao = document.querySelector(".cartao-explicacao");
  const celular = window.innerWidth <= 900;
  const maximo = Math.min(window.innerWidth * (celular ? 0.06 : 0.032), 54);
  const minimo = celular ? 16 : 18;
  let fs = maximo;
  cartao.style.setProperty("--fs", fs + "px");
  if (celular) return; // no celular a tela rola normalmente
  while (fs > minimo && tela.scrollHeight > tela.clientHeight) {
    fs -= 1;
    cartao.style.setProperty("--fs", fs + "px");
  }
}
window.addEventListener("resize", () => { if (telaAtual === "telaResultado") ajustarTextoResultado(); });

function proximaCarta() {
  if (telaAtual === "telaResultado") voltarGrade();
}

function voltarGrade() {
  if (telaAtual === "telaRoleta") {
    // operador clicou errado: cancela a rodada sem contar no placar
    pararAnimacao();
  }
  clearTimeout(timerResultado);
  pararConfete();
  cartaAtual = null;
  palpiteAtual = null;
  mostrarTela("telaGrade");
}

// ---------- destaque de sintaxe simples ----------
const PALAVRAS_CHAVE = new Set(["while", "if", "else", "for", "return", "true", "false", "let", "const", "var", "function", "def", "in", "and", "or", "not", "None", "null"]);
function escaparHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function destacarCodigo(codigo) {
  const regex = /(\/\/.*$|#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_À-ÿ][\wÀ-ÿ]*)(?=\s*\()|([A-Za-z_À-ÿ][\wÀ-ÿ]*)|(&&|\|\||>=|<=|===|==|[+\-*/=<>!])/gm;
  let saida = "";
  let ultimo = 0;
  let m;
  while ((m = regex.exec(codigo)) !== null) {
    saida += escaparHtml(codigo.slice(ultimo, m.index));
    const txt = escaparHtml(m[0]);
    if (m[1]) saida += `<span class="tk-com">${txt}</span>`;
    else if (m[2]) saida += `<span class="tk-str">${txt}</span>`;
    else if (m[3]) saida += `<span class="tk-num">${txt}</span>`;
    else if (m[4]) saida += PALAVRAS_CHAVE.has(m[4]) ? `<span class="tk-kw">${txt}</span>` : `<span class="tk-fn">${txt}</span>`;
    else if (m[5]) saida += PALAVRAS_CHAVE.has(m[5]) ? `<span class="tk-kw">${txt}</span>` : txt;
    else if (m[6]) saida += `<span class="tk-op">${txt}</span>`;
    ultimo = regex.lastIndex;
  }
  saida += escaparHtml(codigo.slice(ultimo));
  return saida;
}

// ================= SONS (Web Audio API) =================
let audio = null;
let saidaGeral = null; // volume geral (barra de volume na engrenagem)
function garantirAudio() {
  if (!audio) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try { audio = new Ctx(); } catch (e) { return null; }
    saidaGeral = audio.createGain();
    saidaGeral.connect(audio.destination);
    aplicarVolume();
  }
  if (audio.state === "suspended") audio.resume();
  return audio;
}

function aplicarVolume() {
  if (saidaGeral) saidaGeral.gain.setTargetAtTime(estado.volume * VOLUME_MAXIMO, audio.currentTime, 0.02);
}

function nota(freq, inicio, duracao, tipo = "sine", volume = 0.2, freqFinal) {
  const ctx = audio;
  const osc = ctx.createOscillator();
  const ganho = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, inicio);
  if (freqFinal) osc.frequency.exponentialRampToValueAtTime(freqFinal, inicio + duracao);
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(volume, inicio + 0.01);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  osc.connect(ganho).connect(saidaGeral);
  osc.start(inicio);
  osc.stop(inicio + duracao + 0.02);
}

function podeTocar() {
  return estado.som && estado.volume > 0 && garantirAudio() && audio.state !== "closed";
}

function somTique() {
  if (!podeTocar()) return;
  const t = audio.currentTime;
  nota(1800, t, 0.035, "square", 0.06, 900);
}

function somVitoria() {
  if (!podeTocar()) return;
  const t = audio.currentTime + 0.02;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, t + i * 0.11, 0.25, "triangle", 0.22));
  nota(1046.5, t + 0.45, 0.6, "triangle", 0.2);
  nota(1318.5, t + 0.45, 0.6, "sine", 0.12);
}

function somBuzzer() {
  if (!podeTocar()) return;
  const t = audio.currentTime + 0.02;
  nota(160, t, 0.28, "sawtooth", 0.18, 150);
  nota(120, t + 0.32, 0.55, "sawtooth", 0.2, 80);
  nota(163, t, 0.28, "square", 0.06, 152);
  nota(122, t + 0.32, 0.55, "square", 0.07, 82);
}

// ================= CONFETE =================
const canvas = $("confete");
const ctx2d = canvas.getContext("2d");
let confetes = [];
let rafConfete = 0;
const CORES_CONFETE = ["#ff3d5a", "#19e3c0", "#ffc21f", "#3f8cff", "#c86bff", "#ffffff"];

function soltarConfete() {
  if (movimentoReduzido) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  confetes = [];
  for (let i = 0; i < 180; i++) {
    // canhão esquerdo atira para a direita e o direito para a esquerda
    const lado = i % 2 ? 1 : -1;
    confetes.push({
      x: lado > 0 ? innerWidth * 0.1 : innerWidth * 0.9,
      y: innerHeight * 0.75,
      vx: lado * (4 + Math.random() * 9),
      vy: -(10 + Math.random() * 12),
      g: 0.32 + Math.random() * 0.12,
      w: 7 + Math.random() * 7,
      h: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.35,
      cor: CORES_CONFETE[i % CORES_CONFETE.length],
      vida: 0
    });
  }
  cancelAnimationFrame(rafConfete);
  rafConfete = requestAnimationFrame(desenharConfete);
}

function desenharConfete() {
  ctx2d.clearRect(0, 0, innerWidth, innerHeight);
  let vivos = 0;
  for (const c of confetes) {
    c.vida++;
    c.vx *= 0.985;
    c.vy += c.g;
    c.vy = Math.min(c.vy, 6);
    c.x += c.vx;
    c.y += c.vy;
    c.rot += c.vr;
    if (c.y < innerHeight + 30) vivos++;
    ctx2d.save();
    ctx2d.translate(c.x, c.y);
    ctx2d.rotate(c.rot);
    ctx2d.scale(1, Math.cos(c.vida * 0.15));
    ctx2d.fillStyle = c.cor;
    ctx2d.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx2d.restore();
  }
  if (vivos > 0) rafConfete = requestAnimationFrame(desenharConfete);
  else pararConfete();
}

function pararConfete() {
  cancelAnimationFrame(rafConfete);
  confetes = [];
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
}

// ================= TELA CHEIA =================
function alternarTelaCheia() {
  try {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  } catch (e) { /* navegador sem suporte */ }
}

// ================= ÁREA DO OPERADOR =================
function abrirPainel() {
  $("confirmaZerar").hidden = true;
  $("exportTexto").hidden = true;
  atualizarBotaoSom();
  $("painelFundo").hidden = false;
  $("opFechar").focus();
}
function fecharPainel() { $("painelFundo").hidden = true; }
const painelAberto = () => !$("painelFundo").hidden;

function atualizarBotaoSom() {
  $("opSom").textContent = estado.som ? "🔊 Som: ligado" : "🔇 Som: desligado";
  const b = $("btnSom");
  b.classList.toggle("mudo", !estado.som);
  b.title = estado.som ? "Desligar som (S)" : "Ligar som (S)";
  b.setAttribute("aria-pressed", String(!estado.som));
  $("opVolume").value = Math.round(estado.volume * 100);
  $("opVolumeValor").textContent = Math.round(estado.volume * 100) + "%";
}

function alternarSom() {
  estado.som = !estado.som;
  salvar();
  atualizarBotaoSom();
  if (estado.som) { garantirAudio(); somTique(); }
  mostrarToast(estado.som ? "🔊 Som ligado" : "🔇 Som desligado");
}

function mostrarToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(mostrarToast.timer);
  mostrarToast.timer = setTimeout(() => { t.hidden = true; }, 2600);
}

function gerarResumo() {
  const agora = new Date();
  const pct = estado.visitantes ? ((estado.acertos / estado.visitantes) * 100).toFixed(1).replace(".", ",") : "0";
  const linhas = [
    "MITO OU VERDADE — Lógica de Programação",
    `Resumo gerado em ${agora.toLocaleDateString("pt-BR")} às ${agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`,
    "",
    `Visitantes: ${estado.visitantes}`,
    `Acertos: ${estado.acertos}`,
    `Erros: ${estado.visitantes - estado.acertos}`,
    `Taxa de acertos: ${pct}%`,
    "",
    "Uso de cada carta:"
  ];
  PERGUNTAS.forEach((p) => {
    const n = estado.usos[p.numero] || 0;
    linhas.push(`${doisDigitos(p.numero)} (${p.nivel}) — ${n} ${n === 1 ? "vez" : "vezes"} — ${p.afirmacao}`);
  });
  return linhas.join("\n");
}

async function exportarPlacar() {
  const texto = gerarResumo();
  let copiou = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      copiou = true;
    }
  } catch (e) { /* tenta o plano B */ }
  const area = $("exportTexto");
  area.value = texto;
  if (!copiou) {
    area.hidden = false;
    area.select();
    try { copiou = document.execCommand("copy"); } catch (e) { copiou = false; }
  }
  if (copiou) mostrarToast("✅ Resumo copiado! É só colar no relatório.");
  else { area.hidden = false; area.select(); mostrarToast("Não deu para copiar sozinho: selecione o texto e use Ctrl+C."); }
}

// ================= EVENTOS =================
function ligarEventos() {
  $("btnMito").addEventListener("click", () => responder("MITO"));
  $("btnVerdade").addEventListener("click", () => responder("VERDADE"));
  $("btnVoltarPergunta").addEventListener("click", voltarGrade);
  $("btnTitulo").addEventListener("click", voltarGrade);
  $("btnPular").addEventListener("click", pularRoleta);
  $("btnProxima").addEventListener("click", proximaCarta);
  $("btnTelaCheia").addEventListener("click", alternarTelaCheia);
  $("btnEngrenagem").addEventListener("click", abrirPainel);

  $("opFechar").addEventListener("click", fecharPainel);
  $("painelFundo").addEventListener("click", (e) => { if (e.target === $("painelFundo")) fecharPainel(); });
  $("opLiberar").addEventListener("click", () => {
    estado.usadas = [];
    salvar();
    marcarUsadas();
    mostrarToast("🃏 Todas as cartas foram liberadas.");
  });
  $("opSom").addEventListener("click", alternarSom);
  $("btnSom").addEventListener("click", alternarSom);
  $("opVolume").addEventListener("input", (e) => {
    estado.volume = Number(e.target.value) / 100;
    $("opVolumeValor").textContent = e.target.value + "%";
    if (audio) aplicarVolume();
  });
  $("opVolume").addEventListener("change", () => {
    salvar();
    if (garantirAudio()) { aplicarVolume(); somTique(); }
  });
  $("opExportar").addEventListener("click", exportarPlacar);
  $("opZerar").addEventListener("click", () => { $("confirmaZerar").hidden = false; $("opZerarNao").focus(); });
  $("opZerarNao").addEventListener("click", () => { $("confirmaZerar").hidden = true; });
  $("opZerarSim").addEventListener("click", () => {
    const som = estado.som;
    estado = estadoPadrao();
    estado.som = som;
    salvar();
    atualizarPlacar(true);
    marcarUsadas();
    $("confirmaZerar").hidden = true;
    mostrarToast("🗑 Placar zerado.");
  });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tecla = e.key.toLowerCase();

    if (painelAberto()) {
      if (tecla === "escape") { e.preventDefault(); fecharPainel(); }
      return;
    }
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;

    if (tecla === "f") { e.preventDefault(); alternarTelaCheia(); return; }
    if (tecla === "s") { e.preventDefault(); alternarSom(); return; }
    if (tecla === "escape") { e.preventDefault(); voltarGrade(); return; }

    if (telaAtual === "telaPergunta") {
      if (tecla === "m") { e.preventDefault(); responder("MITO"); }
      else if (tecla === "v") { e.preventDefault(); responder("VERDADE"); }
    } else if (telaAtual === "telaRoleta") {
      if (tecla === " " || tecla === "spacebar") { e.preventDefault(); pularRoleta(); }
      if (tecla === "enter") e.preventDefault();
    } else if (telaAtual === "telaResultado") {
      if (tecla === "enter") { e.preventDefault(); proximaCarta(); }
      if (tecla === " ") e.preventDefault();
    }
  });
}

// ================= INÍCIO =================
carregar();
if (typeof estado.volume !== "number" || isNaN(estado.volume)) estado.volume = 1;
montarGrade();
montarRoleta();
atualizarPlacar(false);
ligarEventos();
atualizarBotaoSom();
