// Gera docs/apresentacao2/apresentacao-projeto2.pptx, o pitch do Projeto 2 (15 minutos), com
// transições e animações de entrada. Requer Node e pptxgenjs:
//   npm install pptxgenjs   e depois   node docs/apresentacao2/gerar.js
// Os números vêm de dados.json, gravado por dados_pitch.py a partir das consultas e do banco.
// Cada slide declara quem apresenta e o tempo previsto; os quatro blocos somam 3 min 45 s cada.
//
// Identidade visual própria do pitch: fundo papel, verde-petróleo para os dados, tijolo como único
// acento (o "ponto" da vaga no mapa), títulos em Bahnschrift e texto em Segoe UI. Gráficos
// desenhados com formas, para destacar uma barra e animar a entrada. Sem cartões com sombra.
// A persona (Renata) é hipotética, desenhada pelo grupo em renata.svg; todos os números são reais
// e estão em dados.json. Os dados testados são de São Paulo; o pitch propõe um piloto em São Carlos.
"use strict";
const fs = require("fs");
const path = require("path");
const MODULO_PPTX = process.env.PPTXGENJS || "pptxgenjs";
const pptxgen = require(MODULO_PPTX);

const AQUI = __dirname;
const D = JSON.parse(fs.readFileSync(path.join(AQUI, "dados.json"), "utf8"));
const TOTAL_SLIDES = 17;

const COR = {
  papel: "F5F1EA", tinta: "1C2B27", texto: "2B3532", suave: "5E6B66", linha: "D8CFBF", areia: "ECE4D6",
  petroleo: "008C7E", tijolo: "D9532B",
  noite: "10302C", petroleoNoite: "26A08F", tijoloNoite: "E2683F", claroNoite: "D6E3DD", salvia: "9FBFB4",
};
const F = { titulo: "Bahnschrift SemiBold", numero: "Bahnschrift Light", corpo: "Segoe UI", forte: "Segoe UI Semibold" };
const BLOCO = {
  1: ["Kevenn", "O problema"], 2: ["Thiago", "A solução"],
  3: ["Daniel", "A decisão da Renata"], 4: ["Luís", "O que a prefeitura ganha"],
};

// Nomes com acento para o que o banco guarda em maiúsculas sem acento.
const NOMES = {
  IPIRANGA: "Ipiranga", "JACANA/TREMEMBE": "Jaçanã/Tremembé", PENHA: "Penha", "CAMPO LIMPO": "Campo Limpo",
  "SANTO AMARO": "Santo Amaro", "SAO MATEUS": "São Mateus", ITAQUERA: "Itaquera", "CAPELA DO SOCORRO": "Capela do Socorro",
  "SAO MIGUEL": "São Miguel", "PIRITUBA/JARAGUA": "Pirituba/Jaraguá", BUTANTA: "Butantã",
  "FREGUESIA/BRASILANDIA": "Freguesia/Brasilândia", GUAIANASES: "Guaianases",
  SACOMA: "Sacomã", "SAO LUCAS": "São Lucas", SAUDE: "Saúde", "VILA PRUDENTE": "Vila Prudente", CAMBUCI: "Cambuci",
  "VILA MARIANA": "Vila Mariana", CURSINO: "Cursino", LIBERDADE: "Liberdade", SE: "Sé", "BOM RETIRO": "Bom Retiro",
  "SANTA CECILIA": "Santa Cecília", REPUBLICA: "República", "BELA VISTA": "Bela Vista", CONSOLACAO: "Consolação",
  MOEMA: "Moema", SAPOPEMBA: "Sapopemba", TREMEMBE: "Tremembé", "JARDIM SAO LUIS": "Jardim São Luís",
  "JARDIM ANGELA": "Jardim Ângela", BRAS: "Brás", GRAJAU: "Grajaú", JABAQUARA: "Jabaquara",
};
const nome = (s) => NOMES[s] || s.charAt(0) + s.slice(1).toLowerCase();
const milhar = (n) => Math.round(n).toLocaleString("pt-BR");
const decimal = (n, casas = 1) => n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const pct = (p) => `${Math.round(p * 100)}%`;

// ------------------------------------------------------------------ números usados nos textos
const fila = D.fila_creche_junho;
const fila2015 = fila.find((f) => f.ano === 2015);
const fila2024 = fila.find((f) => f.ano === 2024);
const queda = 1 - fila2024.fila / fila2015.fila;
const esp = D.espera_jun2024;
const tres = D.tres_maiores_dres;
const porDre = D.fila_jun2024_por_dre;
const dreRenata = D.dre_com_maior_fila;
const filaDreRenata = porDre.find((d) => d.dre === dreRenata).fila;
const distritos = D.fila_jun2024_distritos_da_dre_maior;
const doisMaiores = distritos.slice(0, 2);
const somaDois = doisMaiores[0].fila + doisMaiores[1].fila;
const top10 = D.fila_jun2024_top10_distritos;
const media = D.oferta_municipio.por_100;
const abaixoDaMedia = top10.filter((d) => d.matriculas_por_100_criancas < media);
const menorOferta = [...top10].sort((a, b) => a.matriculas_por_100_criancas - b.matriculas_por_100_criancas)[0];
const menorNaDreRenata = distritos.some((d) => d.distrito === menorOferta.distrito);
const turmaMun = (ano) => D.criancas_por_turma_creche.find((t) => t.ano === ano && t.nivel === "MUNICIPIO").alunos_por_turma;
const turmasDre2024 = D.criancas_por_turma_creche.filter((t) => t.ano === 2024 && t.nivel === "DRE");
const rede2024 = D.rede_creche.filter((r) => r.ano === 2024);
const conveniada = rede2024.filter((r) => r.rede === "CONVENIADA").reduce((s, r) => s + r.participacao_no_ano, 0);
const conveniadaIntegral = rede2024.filter((r) => r.rede === "CONVENIADA").every((r) => r.jornada === "INTEGRAL");
const corr = D.correlacao_fila_abandono;
const corrMin = Math.min(...corr.map((c) => c.correlacao));
const corrMax = Math.max(...corr.map((c) => c.correlacao));
if (!menorNaDreRenata) throw new Error("a história da Renata supõe que o distrito de menor oferta fica na Diretoria dela");
if (!conveniadaIntegral) throw new Error("o texto diz que a rede conveniada é toda em jornada integral");

// ------------------------------------------------------------------ apresentação e layouts
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13,33 x 7,5 polegadas
pres.title = "CrecheMap: onde abrir a próxima vaga de creche em São Paulo";
pres.author = "Grupo 7, SCC0245";
pres.theme = { headFontFace: F.titulo, bodyFontFace: F.corpo };

function layout(nomeLayout, fundo, corNumero) {
  pres.defineSlideMaster({
    title: nomeLayout,
    background: { color: fundo },
    objects: [],
    slideNumber: { x: 12.1, y: 6.95, w: 0.7, h: 0.32, fontFace: F.titulo, fontSize: 12, color: corNumero, align: "right" },
  });
}
layout("PAPEL", COR.papel, COR.tijolo);
layout("NOITE", COR.noite, COR.tijoloNoite);

// ------------------------------------------------------------------ utilitários
// Animação: o objectName "<efeito>:<ordem>:<n>" diz como e em que ordem o elemento entra.
// efeitos: "fade" (esmaecer), "wipeL" (surge da esquerda, para barras horizontais) e
// "wipeU" (surge de baixo, para colunas). Elementos sem ordem já aparecem com o slide.
let objeto = 0;
const anim = (ordem, efeito = "fade") => (ordem ? { objectName: `${efeito}:${ordem}:${(objeto += 1)}` } : {});
let secaoAtual = 0;
let numero = 0;
const minutosDoBloco = { 1: 0, 2: 0, 3: 0, 4: 0 };
const transicoes = {};

function novoSlide(bloco, segundos, notas, opcoes = {}) {
  const inicioDeBloco = bloco !== secaoAtual;
  if (inicioDeBloco) {
    pres.addSection({ title: `Bloco ${bloco} · ${BLOCO[bloco][0]} · ${BLOCO[bloco][1]}` });
    secaoAtual = bloco;
  }
  const escuro = Boolean(opcoes.escuro);
  const s = pres.addSlide({ masterName: escuro ? "NOITE" : "PAPEL",
    sectionTitle: `Bloco ${bloco} · ${BLOCO[bloco][0]} · ${BLOCO[bloco][1]}` });
  numero += 1;
  transicoes[numero] = inicioDeBloco && numero > 1 ? "push" : "fade";
  minutosDoBloco[bloco] += segundos;
  const tempo = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
  s.addNotes(`Apresenta: ${BLOCO[bloco][0]} (bloco ${bloco} de 4). Tempo previsto: ${tempo}.\n\n${notas}`);
  if (numero > 1) {
    texto(s, `CrecheMap   ·   ${BLOCO[bloco][1]}`, 0.6, 6.98, 8, 0.28,
      { tam: 10, cor: escuro ? COR.salvia : COR.suave });
  }
  if (opcoes.titulo) {
    texto(s, opcoes.titulo, 0.6, 0.45, opcoes.larguraTitulo || 12.1, opcoes.alturaTitulo || 1.15,
      { fonte: F.titulo, tam: opcoes.tamTitulo || 30, cor: escuro ? COR.papel : COR.tinta, entrelinha: 0.95 });
  }
  return s;
}

function texto(s, conteudo, x, y, w, h, o = {}) {
  s.addText(conteudo, {
    x, y, w, h, fontFace: o.fonte || F.corpo, fontSize: o.tam || 16, bold: false, italic: Boolean(o.italico),
    color: o.cor || COR.texto, align: o.alinhar || "left", valign: o.valign || "top", margin: 0, isTextBox: true,
    lineSpacingMultiple: o.entrelinha, paraSpaceAfter: o.espaco || 0, fit: "none",
    ...anim(o.ordem, o.efeito),
  });
}

function ret(s, x, y, w, h, cor, o = {}) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: cor, transparency: o.transparencia || 0 },
    line: { color: cor, width: 0, transparency: 100 }, ...anim(o.ordem, o.efeito) });
}

function filete(s, x, y, w, h, cor, o = {}) {
  s.addShape(pres.shapes.LINE, { x, y, w, h, line: { color: cor, width: o.pt || 0.75,
    transparency: o.transparencia || 0, endArrowType: o.seta ? "triangle" : undefined }, ...anim(o.ordem) });
}

// o "ponto" da vaga: um círculo cheio com um anel em volta
function ping(s, cx, cy, cor, o = {}) {
  const d = o.d || 0.16;
  const anel = d * 2.6;
  s.addShape(pres.shapes.OVAL, { x: cx - anel / 2, y: cy - anel / 2, w: anel, h: anel,
    fill: { color: cor, transparency: 100 }, line: { color: cor, width: 1.25, transparency: 35 }, ...anim(o.ordem) });
  s.addShape(pres.shapes.OVAL, { x: cx - d / 2, y: cy - d / 2, w: d, h: d,
    fill: { color: cor }, line: { color: cor, width: 0 }, ...anim(o.ordem) });
}

// linha reta entre dois pontos quaisquer (o pptxgenjs pede caixa positiva e espelhamento)
function ligar(s, x1, y1, x2, y2, cor, pt, ordem) {
  const espelhar = (x2 - x1) * (y2 - y1) < 0;
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
    flipH: espelhar, line: { color: cor, width: pt }, ...anim(ordem) });
}

// retrato da Renata (desenho do grupo em renata.svg, convertido para renata.png)
const RETRATO = path.join(AQUI, "renata.png");
function retrato(s, x, y, d, ordem) {
  s.addImage({ path: RETRATO, x, y, w: d, h: d, altText: "Ilustração da Renata, personagem hipotética do pitch",
    ...anim(ordem) });
}

function fonte(s, conteudo, escuro = false) {
  texto(s, conteudo, 0.6, 6.5, 12.1, 0.3, { tam: 10, italico: true, cor: escuro ? COR.salvia : COR.suave });
}

// barras horizontais desenhadas com formas; itens: [{ rotulo, valor, destaque }]
function barrasH(s, itens, x, y, w, h, o = {}) {
  const larguraRotulo = o.larguraRotulo || 2.3;
  const maximo = o.maximo || Math.max(...itens.map((i) => i.valor));
  const passo = h / itens.length;
  const grossura = Math.min(passo * 0.62, 0.34);
  const area = w - larguraRotulo - 0.75;
  itens.forEach((it, i) => {
    const yy = y + i * passo;
    const comprimento = Math.max(0.03, (it.valor / maximo) * area);
    const cor = it.destaque ? (o.corDestaque || COR.tijolo) : (o.cor || COR.petroleo);
    texto(s, it.rotulo, x, yy, larguraRotulo - 0.15, passo, { tam: o.tam || 12, alinhar: "right", valign: "middle",
      cor: it.destaque ? cor : (o.corRotulo || COR.texto), fonte: it.destaque ? F.forte : F.corpo });
    ret(s, x + larguraRotulo, yy + (passo - grossura) / 2, comprimento, grossura, cor,
      { ordem: o.ordem || 1, efeito: "wipeL" });
    texto(s, o.formato ? o.formato(it.valor) : milhar(it.valor), x + larguraRotulo + comprimento + 0.08, yy, 0.8, passo,
      { tam: o.tam || 12, valign: "middle", cor: it.destaque ? cor : (o.corRotulo || COR.texto),
        fonte: it.destaque ? F.forte : F.corpo, ordem: (o.ordem || 1) + 1 });
  });
}

// ================================================================== BLOCO 1 · KEVENN · O PROBLEMA

// 1. Capa: o nome do produto e um mapa de pontos com a vaga encontrada
{
  const s = novoSlide(1, 15,
    "Bom, vamos começar com uma pergunta que toda prefeitura enfrenta: onde abrir a próxima vaga de creche? " +
    "Nós somos o Grupo 7 e criamos o CrecheMap, que responde a essa pergunta com os dados que a própria prefeitura já publica. " +
    "Testamos com os dados abertos de São Paulo, que publica tudo de que o CrecheMap precisa; o nosso alvo é São Carlos.",
    { escuro: true });
  texto(s, "SCC0245 · Processamento Analítico de Dados · Grupo 7", 0.6, 0.6, 8, 0.3, { tam: 13, cor: COR.salvia });
  texto(s, "CrecheMap", 0.6, 1.7, 8, 1.3, { fonte: F.titulo, tam: 72, cor: COR.papel, ordem: 1 });
  texto(s, "Onde abrir a próxima vaga de creche, com os dados que a prefeitura já publica",
    0.6, 3.1, 7.2, 1.0, { tam: 24, cor: COR.claroNoite, entrelinha: 1.05, ordem: 2 });
  texto(s, "Testado com os dados abertos de São Paulo. Pensado para São Carlos.", 0.6, 4.2, 8.0, 0.45,
    { fonte: F.forte, tam: 17, cor: COR.tijoloNoite, ordem: 3 });
  // mapa de pontos: uma mancha irregular, como a cidade vista de cima
  const [cx, cy, a, b] = [10.7, 3.15, 2.15, 2.35];
  for (let lin = 0; lin < 13; lin += 1) {
    for (let col = 0; col < 12; col += 1) {
      const px = 8.55 + col * 0.37;
      const py = 0.95 + lin * 0.37;
      const ruido = ((lin * 7 + col * 13) % 5) * 0.035;
      if (((px - cx) / a) ** 2 + ((py - cy) / b) ** 2 > 1 - ruido) continue;
      s.addShape(pres.shapes.OVAL, { x: px - 0.045, y: py - 0.045, w: 0.09, h: 0.09,
        fill: { color: COR.petroleoNoite, transparency: 35 }, line: { color: COR.petroleoNoite, width: 0, transparency: 100 } });
    }
  }
  ping(s, 11.14, 3.91, COR.tijoloNoite, { d: 0.2, ordem: 4 });
  texto(s, "Kevenn Laranjeira de Oliveira · Thiago Rodrigues Gouveia da Silva\nDaniel Afonso Borges dos Santos · Luís Antônio Arruda Soares",
    0.6, 5.45, 9.5, 0.7, { tam: 14, cor: COR.papel, entrelinha: 1.1 });
  texto(s, "São Carlos, dezembro de 2026", 0.6, 6.3, 6, 0.3, { tam: 12, cor: COR.salvia });
}

// 2. A persona
{
  const s = novoSlide(1, 55,
    "Para mostrar o problema, quero apresentar a Renata. Ela é uma personagem que criamos, mas o problema dela é real. " +
    `A Renata coordena o planejamento da Diretoria Regional do ${nome(dreRenata)}, em São Paulo, a cidade onde testamos o CrecheMap. Este ano, ela pode abrir novas turmas de creche e precisa justificar a escolha do lugar. ` +
    `E a pressão é grande: em junho de 2024, ${filaDreRenata} crianças esperavam vaga de creche na Diretoria dela, a maior fila entre as 13 Diretorias da cidade. ` +
    "Guardem a Renata: vamos acompanhar a decisão dela ao longo do pitch.",
    { titulo: "Esta é a Renata. Ela precisa escolher onde abrir a próxima turma de creche.",
      larguraTitulo: 6.6, alturaTitulo: 1.6, tamTitulo: 29 });
  ret(s, 7.55, 0, 5.783, 7.5, COR.noite);
  retrato(s, 0.6, 2.2, 1.6, 1);
  texto(s, "Renata", 2.45, 2.35, 4.7, 0.5, { fonte: F.titulo, tam: 26, cor: COR.tinta, ordem: 1 });
  texto(s, `coordenadora de planejamento da Diretoria Regional de Educação do ${nome(dreRenata)}, em São Paulo`, 2.45, 2.9, 4.7, 0.8,
    { tam: 15, cor: COR.texto, ordem: 1 });
  const linhas = [
    ["O desafio", "pode abrir novas turmas de creche neste ano"],
    ["A cobrança", "justificar para a Secretaria por que escolheu cada lugar"],
    ["O obstáculo", "os dados estão espalhados em três bases públicas"],
  ];
  linhas.forEach(([rotulo, frase], i) => {
    const y = 4.05 + i * 0.68;
    filete(s, 0.6, y, 6.5, 0, COR.linha, { ordem: 2 + i });
    texto(s, rotulo, 0.6, y + 0.12, 1.75, 0.5, { fonte: F.forte, tam: 15, cor: COR.tijolo, ordem: 2 + i });
    texto(s, frase, 2.35, y + 0.12, 4.8, 0.5, { tam: 15, cor: COR.texto, ordem: 2 + i });
  });
  texto(s, "Personagem hipotética, ilustração do grupo. Todos os números deste pitch são reais.", 0.6, 6.2, 6.5, 0.3,
    { tam: 11, italico: true, cor: COR.suave });
  texto(s, "Na Diretoria dela, em junho de 2024,", 7.95, 1.35, 5, 0.4, { tam: 16, cor: COR.claroNoite, ordem: 5 });
  texto(s, String(filaDreRenata), 7.95, 1.75, 5, 1.9, { fonte: F.numero, tam: 120, cor: COR.papel, ordem: 5 });
  texto(s, "crianças esperavam vaga de creche", 7.95, 3.75, 5, 0.5, { tam: 20, cor: COR.papel, ordem: 6 });
  texto(s, "a maior fila entre as 13 Diretorias da cidade", 7.95, 4.3, 5, 0.5, { tam: 16, cor: COR.salvia, ordem: 6 });
  ping(s, 8.2, 5.35, COR.tijoloNoite, { ordem: 7 });
  texto(s, "Fila de creche em junho de 2024. Fonte: SME-SP, Demanda Registrada e Matrículas; cálculo do grupo.",
    7.95, 6.45, 5.1, 0.45, { tam: 10, italico: true, cor: COR.salvia });
}

// 3. A fila caiu 97%, mas não acabou
{
  const s = novoSlide(1, 50,
    `Antes de falar da Renata, um reconhecimento: São Paulo fez um trabalho enorme. A fila de creche de junho caiu de ${milhar(fila2015.fila)} crianças em 2015 para ${milhar(fila2024.fila)} em 2024, uma queda de ${pct(queda)}. ` +
    `Mas ${milhar(fila2024.fila)} crianças ainda esperavam. E essa fila que restou tem uma natureza diferente, como mostra o próximo slide.`,
    { escuro: true, titulo: `A cidade reduziu a fila de creche em ${pct(queda)} em dez anos` });
  const maximo = fila2015.fila;
  const base = 5.75;
  fila.forEach((f, i) => {
    const x = 0.75 + i * 0.8;
    const altura = Math.max(0.04, (f.fila / maximo) * 3.55);
    const ultimo = f.ano === 2024;
    ret(s, x, base - altura, 0.52, altura, ultimo ? COR.tijoloNoite : COR.petroleoNoite, { ordem: 1, efeito: "wipeU" });
    texto(s, milhar(f.fila), x - 0.25, base - altura - 0.33, 1.02, 0.3,
      { tam: 10, alinhar: "center", cor: ultimo ? COR.tijoloNoite : COR.claroNoite, ordem: 2 });
    texto(s, String(f.ano), x - 0.25, base + 0.08, 1.02, 0.3, { tam: 11, alinhar: "center", cor: COR.salvia });
  });
  texto(s, milhar(fila2024.fila), 9.2, 1.95, 3.6, 1.3, { fonte: F.numero, tam: 80, cor: COR.tijoloNoite, ordem: 3 });
  texto(s, "crianças ainda esperavam vaga de creche em junho de 2024", 9.2, 3.3, 3.6, 0.9,
    { tam: 18, cor: COR.papel, ordem: 4 });
  texto(s, "A fila que restou não se resolve abrindo vaga em qualquer lugar.", 9.2, 4.45, 3.6, 0.9,
    { tam: 15, italico: true, cor: COR.salvia, ordem: 4 });
  fonte(s, "Fila de creche em junho de cada ano. Fonte: SME-SP, Demanda Registrada e Matrículas; cálculo do grupo.", true);
}

// 4. Onde atacamos
{
  const quadrados = Math.round((esp.com_opcao / esp.total) * 100);
  const s = novoSlide(1, 60,
    `Olhem quem está nessa fila. De cada 100 crianças, ${quadrados} esperam uma unidade específica, escolhida pela família: são ${milhar(esp.com_opcao)} das ${milhar(esp.total)}. ` +
    `As outras ${milhar(esp.sem_opcao)} aceitam qualquer unidade, e nenhuma delas esperava havia mais de 30 dias. ` +
    "Então é aqui que nós atacamos: não falta vaga em geral, falta vaga no lugar certo. O nosso alvo é a decisão de onde abrir a próxima turma de creche, distrito a distrito.",
    { titulo: "Onde atacamos: a vaga no lugar certo" });
  const lado = 0.36;
  const vao = 0.07;
  for (let i = 0; i < 100; i += 1) {
    const lin = Math.floor(i / 10);
    const col = i % 10;
    const escolhida = i < quadrados;
    ret(s, 0.6 + col * (lado + vao), 1.8 + lin * (lado + vao), lado, lado,
      escolhida ? COR.tijolo : COR.petroleo, { ordem: escolhida ? 1 : 2 });
  }
  texto(s, milhar(esp.com_opcao), 5.4, 1.65, 3.5, 0.95, { fonte: F.numero, tam: 56, cor: COR.tijolo, ordem: 1 });
  texto(s, `crianças (${quadrados} em cada 100) esperavam uma unidade específica, escolhida pela família`,
    5.4, 2.6, 7.2, 0.7, { tam: 17, cor: COR.texto, ordem: 1 });
  texto(s, milhar(esp.sem_opcao), 5.4, 3.4, 3.5, 0.95, { fonte: F.numero, tam: 56, cor: COR.petroleo, ordem: 2 });
  texto(s, "aceitavam qualquer unidade, e nenhuma delas esperava havia mais de 30 dias",
    5.4, 4.35, 7.2, 0.7, { tam: 17, cor: COR.texto, ordem: 2 });
  ret(s, 5.4, 5.3, 0.07, 0.95, COR.tijolo, { ordem: 3 });
  texto(s, "Nosso alvo não é abrir vaga em qualquer lugar. É indicar onde a próxima turma de creche faz mais diferença.",
    5.65, 5.3, 7.05, 0.95, { fonte: F.titulo, tam: 19, cor: COR.tinta, valign: "middle", ordem: 3 });
  fonte(s, "Fila de creche em junho de 2024; cada quadrado é 1% da fila. Fonte: SME-SP, Demanda Registrada e Matrículas; cálculo do grupo.");
}

// 5. Por que é difícil hoje
{
  const s = novoSlide(1, 45,
    "E por que isso ainda é difícil? Porque, para escolher o lugar, a Renata precisa combinar três bases públicas que não conversam entre si: a fila, as matrículas e a população. " +
    "Sem limpeza, os números enganam: em junho de 2022, 38.869 matrículas de creche pareciam ativas sem estar, porque transferências foram publicadas sem data de fim. " +
    "Um número assim faz a oferta parecer maior do que é. Agora o Thiago mostra como resolvemos isso.",
    { titulo: "Hoje, a resposta exige cruzar três bases que não conversam" });
  const bases = [
    ["Fila", "Planilha por distrito, publicada em sete formatos diferentes ao longo dos anos"],
    ["Matrículas", "13,4 milhões de registros; de 2022 a 2024, o código da escola foi publicado corrompido"],
    ["População", "Censo do IBGE, por setor censitário e em faixas de cinco anos de idade"],
  ];
  bases.forEach(([titulo, desc], i) => {
    const x = 0.6 + i * 4.15;
    if (i > 0) filete(s, x - 0.3, 1.95, 0, 2.6, COR.linha);
    texto(s, String(i + 1), x, 1.8, 1, 0.9, { fonte: F.numero, tam: 48, cor: COR.petroleo, ordem: 1 + i });
    texto(s, titulo, x, 2.75, 3.6, 0.5, { fonte: F.titulo, tam: 22, cor: COR.tinta, ordem: 1 + i });
    texto(s, desc, x, 3.3, 3.6, 1.3, { tam: 15, cor: COR.texto, ordem: 1 + i });
  });
  ret(s, 0, 4.85, 13.333, 1.45, COR.areia, { ordem: 4 });
  texto(s, "38.869", 0.6, 4.95, 3.3, 1.25, { fonte: F.numero, tam: 54, cor: COR.tijolo, valign: "middle", ordem: 4 });
  texto(s, "matrículas de creche pareciam ativas em junho de 2022 sem estar, porque transferências foram publicadas sem data de fim. Um número assim faz a oferta parecer maior do que é.",
    3.9, 4.95, 8.8, 1.25, { tam: 16, cor: COR.texto, valign: "middle", ordem: 4 });
  fonte(s, "Fontes: SME-SP (Microdados de Matrículas; Demanda Registrada e Matrículas) e IBGE (Censo 2022); medições do grupo.");
}

// ================================================================== BLOCO 2 · THIAGO · A SOLUÇÃO

// 6. O produto
{
  const s = novoSlide(2, 45,
    "Para a Renata, e para qualquer gestor da rede, criamos o CrecheMap. O coração dele é um data warehouse. " +
    "Em palavras simples, é um banco de dados feito para análise: ele reúne dados de várias fontes, já limpos, e os guarda organizados por assunto, lugar e data. " +
    "Por isso uma pergunta que combina fila, matrícula e população é respondida em segundos. O gestor não precisa conhecer o banco: as respostas ficam prontas.",
    { escuro: true, titulo: "Apresentamos o CrecheMap" });
  texto(s, "O coração do CrecheMap é um data warehouse.", 0.6, 1.8, 5.7, 1.1,
    { fonte: F.titulo, tam: 28, cor: COR.papel, entrelinha: 1.0, ordem: 1 });
  texto(s, "Um data warehouse é um banco de dados feito para análise. Ele reúne dados de várias fontes, já limpos, e os guarda organizados por assunto, lugar e data. Assim, a pergunta do gestor é respondida em segundos.",
    0.6, 3.0, 5.6, 1.9, { tam: 17, cor: COR.claroNoite, entrelinha: 1.1, ordem: 1 });
  ping(s, 0.78, 5.55, COR.tijoloNoite, { ordem: 1 });
  texto(s, "Para quem decide onde abrir a vaga: a equipe de planejamento da Secretaria de Educação.",
    1.25, 5.25, 4.9, 0.6, { tam: 15, cor: COR.salvia, valign: "middle", ordem: 1 });
  const valores = [
    ["Tudo junto", "Fila, matrícula e população combinadas por distrito, etapa de ensino e data"],
    ["Conferido", "14 checagens automáticas a cada atualização dos dados"],
    ["Rápido", "As oito consultas prontas respondem em 0,42 segundo, somadas"],
  ];
  valores.forEach(([t, d], i) => {
    const y = 1.8 + i * 1.5;
    filete(s, 6.9, y, 5.8, 0, COR.salvia, { transparencia: 50, ordem: 2 + i });
    texto(s, t, 6.9, y + 0.18, 5.8, 0.5, { fonte: F.titulo, tam: 22, cor: COR.tijoloNoite, ordem: 2 + i });
    texto(s, d, 6.9, y + 0.7, 5.8, 0.7, { tam: 16, cor: COR.claroNoite, ordem: 2 + i });
  });
}

// 7. Como funciona
{
  const s = novoSlide(2, 55,
    "Funciona em três passos e um comando. Primeiro, o CrecheMap busca os arquivos no portal de dados abertos da prefeitura e no IBGE. " +
    "Depois, limpa e confere: acerta nomes escritos de jeitos diferentes, datas em cinco formatos e o código da escola, que foi publicado corrompido de 2022 a 2024. " +
    "Por fim, responde às perguntas. Do download às respostas, o processo inteiro leva cerca de dez minutos em um computador comum.",
    { titulo: "Como funciona: três passos e um comando" });
  const passos = [
    ["Busca", "Baixa os arquivos do portal de dados abertos da prefeitura e do IBGE"],
    ["Limpa e confere", "Acerta nomes, datas e códigos e faz 14 checagens de qualidade"],
    ["Responde", "Entrega as respostas das perguntas do gestor em tabelas e gráficos"],
  ];
  passos.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.15;
    texto(s, String(i + 1), x, 1.7, 1.2, 1.15, { fonte: F.numero, tam: 64, cor: COR.petroleo, ordem: 1 + i });
    texto(s, t, x, 2.9, 3.6, 0.5, { fonte: F.titulo, tam: 22, cor: COR.tinta, ordem: 1 + i });
    texto(s, d, x, 3.45, 3.5, 1.0, { tam: 15, cor: COR.texto, ordem: 1 + i });
    if (i < 2) filete(s, x + 1.05, 2.3, 2.75, 0, COR.tijolo, { pt: 1.25, seta: true, ordem: 1 + i });
  });
  filete(s, 0.6, 4.75, 12.1, 0, COR.linha);
  texto(s, "As fontes", 0.6, 4.9, 3, 0.35, { fonte: F.titulo, tam: 14, cor: COR.petroleo, ordem: 4 });
  const fontes = [
    ["Microdados de Matrículas", "SME-SP · 13,4 milhões de registros, de 2015 a 2024"],
    ["Demanda Registrada e Matrículas", "SME-SP · 44 meses de fila, por distrito e etapa"],
    ["Censo Demográfico 2022", "IBGE · população de 26.889 setores censitários"],
  ];
  fontes.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.15;
    texto(s, t, x, 5.3, 3.8, 0.35, { fonte: F.forte, tam: 15, cor: COR.tinta, ordem: 4 });
    texto(s, d, x, 5.68, 3.8, 0.6, { tam: 13, cor: COR.suave, ordem: 4 });
  });
  fonte(s, "Do download às respostas, o processo inteiro leva cerca de 10 minutos em um computador comum.");
}

// 8. A constelação de fatos: o desenho do data warehouse, explicado para quem não é da área
{
  const s = novoSlide(2, 65,
    "Este é o desenho do data warehouse por dentro, o que os especialistas chamam de constelação de fatos. " +
    "Cada círculo é um assunto que o CrecheMap registra com números: matrícula, desfecho do ano escolar, turmas, fila e população. " +
    "Cada etiqueta é um jeito de separar esses números: por escola, por data, por idade, por etapa. " +
    "A cor indica a origem do dado: verde, dos microdados de matrícula da Secretaria; tijolo, da planilha da fila; escuro, do Censo do IBGE. " +
    "E o ponto principal: o território liga os cinco assuntos. É por isso que uma única consulta põe lado a lado a fila, a matrícula e a população do mesmo distrito. " +
    "Dentro de cada círculo estão as consultas, de C1 a C8, que usam aquele assunto.",
    { titulo: "Por dentro do data warehouse: cinco assuntos ligados pelo território", tamTitulo: 28 });
  const xs = [0.95, 2.2, 3.45, 4.7, 5.95, 7.2, 8.45];
  const [yCima, yBaixo, hEtiqueta, wEtiqueta] = [1.7, 5.4, 0.52, 1.15];
  const dims = {
    perfil: ["Perfil do aluno", xs[0], "cima"], data: ["Data", xs[1], "cima"], ano: ["Ano letivo", xs[2], "cima"],
    escola: ["Escola", xs[3], "cima"], turno: ["Turno", xs[4], "cima"], serie: ["Série", xs[5], "cima"],
    tempo: ["Tempo (mês)", xs[6], "cima"],
    deficiencia: ["Deficiência", xs[0], "baixo"], situacao: ["Situação da matrícula", xs[1], "baixo"],
    idade: ["Idade", xs[2], "baixo"], territorio: ["Território", xs[3], "baixo"], etapa: ["Etapa de ensino", xs[4], "baixo"],
    faixa: ["Faixa etária", xs[5], "baixo"], setor: ["Setor censitário", xs[6], "baixo"],
  };
  const yFato = 3.85;
  const dFato = 1.3;
  const fatos = [
    ["Matrícula", "C2 a C7", 1.3, COR.petroleo,
      ["perfil", "data", "ano", "escola", "turno", "serie", "deficiencia", "situacao", "idade", "territorio"]],
    ["Desfecho", "C6", 3.0, COR.petroleo, ["ano", "escola", "serie", "territorio"]],
    ["Turmas", "C8", 4.7, COR.petroleo, ["ano", "escola", "turno", "serie", "territorio"]],
    ["Fila", "C1, C5 a C7", 6.4, COR.tijolo, ["tempo", "etapa", "territorio"]],
    ["População", "C7", 8.1, COR.noite, ["tempo", "setor", "faixa", "territorio"]],
  ];
  // ligações primeiro, para ficarem por baixo dos círculos e das etiquetas
  for (const [, , xf, , ligadas] of fatos) {
    for (const chave of ligadas) {
      const [, xd, lado] = dims[chave];
      const yd = lado === "cima" ? yCima + hEtiqueta : yBaixo;
      const destaque = chave === "territorio";
      ligar(s, xf, yFato, xd, yd, destaque ? COR.tijolo : "B8AD9B", destaque ? 2 : 0.9, 2);
    }
  }
  for (const [chave, [rotulo, xd, lado]] of Object.entries(dims)) {
    const destaque = chave === "territorio";
    const y = lado === "cima" ? yCima : yBaixo;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: xd - wEtiqueta / 2, y, w: wEtiqueta, h: hEtiqueta, rectRadius: 0.08,
      fill: { color: destaque ? COR.tijolo : COR.areia }, line: { color: destaque ? COR.tijolo : COR.linha, width: 0.75 },
      ...anim(2) });
    texto(s, rotulo, xd - wEtiqueta / 2 + 0.04, y, wEtiqueta - 0.08, hEtiqueta, { tam: 10.5, alinhar: "center", valign: "middle",
      fonte: destaque ? F.forte : F.corpo, cor: destaque ? COR.papel : COR.tinta, ordem: 2 });
  }
  for (const [rotulo, consultas, xf, cor] of fatos) {
    s.addShape(pres.shapes.OVAL, { x: xf - dFato / 2, y: yFato - dFato / 2, w: dFato, h: dFato,
      fill: { color: cor }, line: { color: COR.papel, width: 2.5 }, ...anim(1) });
    s.addText([
      { text: rotulo, options: { fontFace: F.titulo, fontSize: 14, color: COR.papel, breakLine: true } },
      { text: consultas, options: { fontFace: F.corpo, fontSize: 10, color: COR.papel } },
    ], { x: xf - dFato / 2, y: yFato - dFato / 2, w: dFato, h: dFato, align: "center", valign: "middle", margin: 0,
      isTextBox: true, ...anim(1) });
  }
  // explicação para leigos
  const xe = 9.55;
  const we = 3.2;
  texto(s, "Como ler", xe, 1.7, we, 0.35, { fonte: F.titulo, tam: 16, cor: COR.tijolo, ordem: 3 });
  texto(s, [
    { text: "Círculo: ", options: { fontFace: F.forte, breakLine: false } },
    { text: "um assunto com números, como a fila ou a matrícula. É o que se chama de fato." },
  ], xe, 2.1, we, 0.75, { tam: 12.5, ordem: 3 });
  texto(s, [
    { text: "Etiqueta: ", options: { fontFace: F.forte, breakLine: false } },
    { text: "um jeito de separar os números, por escola, data ou idade. É uma dimensão." },
  ], xe, 2.9, we, 0.75, { tam: 12.5, ordem: 3 });
  texto(s, "O território liga os cinco assuntos. Por isso uma consulta põe lado a lado a fila, a matrícula e a população do mesmo distrito.",
    xe, 3.7, we, 1.05, { fonte: F.forte, tam: 12.5, cor: COR.tijolo, ordem: 4 });
  texto(s, "Origem de cada dado", xe, 4.85, we, 0.3, { fonte: F.forte, tam: 12, cor: COR.tinta, ordem: 5 });
  [[COR.petroleo, "Microdados de Matrículas, SME-SP"], [COR.tijolo, "Demanda Registrada, SME-SP"],
    [COR.noite, "Censo Demográfico 2022, IBGE"]].forEach(([cor, rotulo], i) => {
    const y = 5.22 + i * 0.32;
    s.addShape(pres.shapes.OVAL, { x: xe, y: y + 0.06, w: 0.17, h: 0.17, fill: { color: cor },
      line: { color: cor, width: 0 }, ...anim(5) });
    texto(s, rotulo, xe + 0.28, y, we - 0.28, 0.3, { tam: 11.5, valign: "middle", ordem: 5 });
  });
  fonte(s, "Versão simplificada: as 5 tabelas de fatos e as 14 dimensões, sem os atributos. C1 a C8 são as consultas que usam cada fato. A constelação completa está no Apêndice A do relatório.");
}

// 9. Por que confiar
{
  const s = novoSlide(2, 60,
    "Número incorreto custa caro, então o CrecheMap se confere sozinho. As duas bases da Secretaria registram as mesmas matrículas com diferença abaixo de 1% de 2015 a 2020. " +
    "A cada atualização, 14 checagens automáticas conferem o resultado, e na carga com os dados reais nenhuma deu falha. " +
    "Quando uma fonte tem um defeito conhecido, a checagem registra um alerta, em vez de esconder o problema. " +
    "E recuperamos o código real da escola em 94,8% a 98,6% das matrículas de 2022 a 2024. Agora o Daniel mostra o CrecheMap ajudando a Renata.",
    { escuro: true, titulo: "Por que confiar nos números" });
  const provas = [
    ["menos de 1%", "de diferença entre as duas bases da Secretaria, de 2015 a 2020"],
    ["14", "checagens automáticas a cada atualização; nenhuma falhou na carga real"],
    ["13,4 milhões", "de matrículas carregadas e conferidas, de 2015 a 2024"],
    ["94,8% a 98,6%", "das matrículas de 2022 a 2024 com o código real da escola recuperado"],
  ];
  filete(s, 6.67, 1.85, 0, 4.4, COR.salvia, { transparencia: 50 });
  filete(s, 0.6, 4.05, 12.1, 0, COR.salvia, { transparencia: 50 });
  provas.forEach(([n, l], i) => {
    const x = 0.6 + (i % 2) * 6.4;
    const y = 1.85 + Math.floor(i / 2) * 2.35;
    texto(s, n, x, y, 5.8, 1.05, { fonte: F.numero, tam: 52, cor: COR.tijoloNoite, ordem: 1 + i });
    texto(s, l, x, y + 1.05, 5.6, 0.8, { tam: 16, cor: COR.claroNoite, ordem: 1 + i });
  });
}

// ================================================================== BLOCO 3 · DANIEL · A DECISÃO DA RENATA

// 9. Pergunta 1: onde a fila se concentra
{
  const s = novoSlide(3, 70,
    "Voltamos à Renata. A primeira pergunta dela ao CrecheMap é: onde a fila de creche se concentra? " +
    `Em segundos, a resposta: três Diretorias, ${tres.dres.map(nome).join(", ")}, somam ${milhar(tres.fila)} das ${milhar(fila2024.fila)} crianças, ${pct(tres.parte)} da fila da cidade. ` +
    `E a Diretoria da Renata, a do ${nome(dreRenata)}, lidera, com ${filaDreRenata} crianças.`,
    { titulo: "A primeira pergunta da Renata: onde a fila se concentra?" });
  barrasH(s, porDre.map((d) => ({ rotulo: nome(d.dre), valor: d.fila, destaque: d.dre === dreRenata })),
    0.6, 1.75, 8.1, 4.55, { larguraRotulo: 2.6 });
  texto(s, pct(tres.parte), 9.1, 1.7, 3.6, 1.2, { fonte: F.numero, tam: 72, cor: COR.petroleo, ordem: 3 });
  texto(s, `da fila da cidade está em três Diretorias: ${tres.dres.map(nome).join(", ")}`, 9.1, 2.95, 3.6, 1.0,
    { tam: 16, cor: COR.texto, ordem: 3 });
  texto(s, `${milhar(tres.fila)} das ${milhar(fila2024.fila)} crianças`, 9.1, 4.0, 3.6, 0.4,
    { fonte: F.forte, tam: 15, cor: COR.tinta, ordem: 3 });
  ping(s, 9.28, 5.05, COR.tijolo, { ordem: 4 });
  texto(s, `A Diretoria da Renata lidera, com ${filaDreRenata}.`, 9.65, 4.85, 3.1, 0.45, { fonte: F.forte, tam: 15, cor: COR.tijolo, ordem: 4 });
  fonte(s, "Crianças na fila de creche em junho de 2024, por Diretoria Regional de Educação. Fonte: SME-SP; cálculo do grupo.");
}

// 10. Ampliação: dentro da Diretoria da Renata
{
  const s = novoSlide(3, 65,
    `Mas uma Diretoria é uma região grande. A Renata amplia a resposta: dentro do ${nome(dreRenata)}, onde está a fila? ` +
    `${nome(doisMaiores[0].distrito)} e ${nome(doisMaiores[1].distrito)} somam ${somaDois} das ${filaDreRenata} crianças da Diretoria. ` +
    "Da cidade para a Diretoria e da Diretoria para o distrito, na mesma consulta.",
    { titulo: `Ampliando: dentro do ${nome(dreRenata)}, ${nome(doisMaiores[0].distrito)} e ${nome(doisMaiores[1].distrito)} somam ${somaDois} das ${filaDreRenata} crianças` });
  barrasH(s, distritos.map((d, i) => ({ rotulo: nome(d.distrito), valor: d.fila, destaque: i < 2 })),
    0.6, 1.75, 8.1, 4.6, { larguraRotulo: 2.4, tam: 11 });
  texto(s, String(somaDois), 9.1, 1.7, 3.6, 1.2, { fonte: F.numero, tam: 72, cor: COR.tijolo, ordem: 3 });
  texto(s, `das ${filaDreRenata} crianças da Diretoria estão em ${nome(doisMaiores[0].distrito)} e ${nome(doisMaiores[1].distrito)}`,
    9.1, 2.95, 3.6, 1.0, { tam: 16, cor: COR.texto, ordem: 3 });
  texto(s, "Da cidade ao distrito, na mesma consulta.", 9.1, 4.15, 3.6, 0.8, { fonte: F.forte, tam: 15, cor: COR.tinta, ordem: 4 });
  fonte(s, `Crianças na fila de creche em junho de 2024, nos distritos da Diretoria Regional do ${nome(dreRenata)}. Fonte: SME-SP; cálculo do grupo.`);
}

// 11. Pergunta 2: fila combinada com a população
{
  const s = novoSlide(3, 90,
    "Fila alta, sozinha, não decide. A Renata precisa saber quanta matrícula o distrito tem para as crianças que moram ali, e o CrecheMap combina a fila com o Censo. " +
    "A matrícula e a população são de julho de 2022, data do Censo; a fila é de junho de 2024. " +
    `Dos dez distritos com mais fila na cidade, ${abaixoDaMedia.length} têm menos matrículas por criança que a média, de ${decimal(media, 0)} por 100. ` +
    `E o caso mais forte está na Diretoria da Renata: ${nome(menorOferta.distrito)}, com ${menorOferta.fila} crianças na fila e apenas ${decimal(menorOferta.matriculas_por_100_criancas, 0)} matrículas por 100 crianças. ` +
    "O CrecheMap mostra por onde começar; a decisão final continua sendo da Secretaria. Agora o Luís mostra o que mais o CrecheMap responde.",
    { titulo: "Fila alta, sozinha, não decide: onde há menos matrícula por criança?" });
  const colunas = [[0.6, 3.1, "Distrito", "left"], [3.7, 1.5, "Na fila", "right"], [5.2, 2.6, "Matrículas por 100 crianças", "right"]];
  colunas.forEach(([x, w, t, al]) => texto(s, t, x, 1.7, w, 0.35, { fonte: F.forte, tam: 12, cor: COR.suave, alinhar: al }));
  filete(s, 0.6, 2.1, 7.2, 0, COR.tinta, { pt: 1 });
  top10.forEach((d, i) => {
    const y = 2.15 + i * 0.41;
    const forte = d.distrito === menorOferta.distrito;
    const abaixo = d.matriculas_por_100_criancas < media;
    if (forte) ret(s, 0.6, y, 7.2, 0.41, COR.areia, { ordem: 2 });
    const corLinha = forte ? COR.tijolo : COR.texto;
    const fonteLinha = forte ? F.forte : F.corpo;
    texto(s, nome(d.distrito), 0.75, y, 2.9, 0.41, { tam: 14, valign: "middle", cor: corLinha, fonte: fonteLinha, ordem: 1 });
    texto(s, String(d.fila), 3.7, y, 1.5, 0.41, { tam: 14, valign: "middle", alinhar: "right", cor: corLinha, fonte: fonteLinha, ordem: 1 });
    texto(s, decimal(d.matriculas_por_100_criancas), 5.2, y, 2.45, 0.41, { tam: 14, valign: "middle", alinhar: "right",
      cor: abaixo ? COR.tijolo : COR.texto, fonte: abaixo ? F.forte : F.corpo, ordem: 1 });
    filete(s, 0.6, y + 0.41, 7.2, 0, COR.linha);
  });
  texto(s, `${abaixoDaMedia.length} de 10`, 8.3, 1.7, 4.4, 1.0, { fonte: F.numero, tam: 60, cor: COR.petroleo, ordem: 3 });
  texto(s, `distritos com mais fila têm menos matrículas por criança que a média da cidade (${decimal(media, 0)} por 100)`,
    8.3, 2.7, 4.4, 0.95, { tam: 15, cor: COR.texto, ordem: 3 });
  filete(s, 8.3, 3.85, 4.4, 0, COR.linha, { ordem: 4 });
  ping(s, 8.47, 4.3, COR.tijolo, { ordem: 4 });
  texto(s, nome(menorOferta.distrito), 8.85, 4.05, 3.85, 0.5, { fonte: F.titulo, tam: 24, cor: COR.tijolo, ordem: 4 });
  texto(s, `${menorOferta.fila} crianças na fila e ${decimal(menorOferta.matriculas_por_100_criancas, 0)} matrículas por 100 crianças. Fica na Diretoria da Renata.`,
    8.3, 4.65, 4.4, 1.0, { tam: 15, cor: COR.texto, ordem: 4 });
  fonte(s, "Fila de creche: junho de 2024. Matrículas de 0 a 4 anos e população: 31/07/2022, data do Censo. Fontes: SME-SP e IBGE; cálculo do grupo.");
}

// ================================================================== BLOCO 4 · LUÍS · O QUE A PREFEITURA GANHA

// 12. Perguntas 3 e 4
{
  const lista = [...turmasDre2024].sort((a, b) => b.alunos_por_turma - a.alunos_por_turma);
  const s = novoSlide(4, 55,
    `Antes de abrir a turma, a Renata faz mais duas perguntas. Quantas crianças há em cada turma de creche? A média é de ${decimal(turmaMun(2024))} crianças por turma em 2024, perto disso em todas as Diretorias, e era ${decimal(turmaMun(2019))} em 2019. ` +
    "As bases públicas não informam a capacidade das turmas; por isso o CrecheMap mostra a ocupação, e não se a turma está cheia. " +
    `Quem oferece a vaga? Em 2024, ${pct(conveniada)} das matrículas de creche estavam na rede conveniada, toda em jornada integral. ` +
    "Com isso, a equipe compara abrir uma unidade direta com ampliar um convênio.",
    { titulo: "Mais duas perguntas: quantas crianças por turma e quem oferece a vaga" });
  texto(s, "Crianças por turma de creche em 30 de junho de 2024", 0.6, 1.7, 6.6, 0.35, { fonte: F.forte, tam: 14, cor: COR.tinta });
  barrasH(s, lista.map((t) => ({ rotulo: nome(t.dre), valor: t.alunos_por_turma })), 0.6, 2.1, 6.6, 3.85,
    { larguraRotulo: 2.4, tam: 11, maximo: 12, formato: (v) => decimal(v) });
  texto(s, `Média da cidade: ${decimal(turmaMun(2024))} por turma (${decimal(turmaMun(2019))} em 2019)`, 0.6, 6.08, 6.6, 0.3,
    { fonte: F.forte, tam: 12, cor: COR.tijolo, ordem: 3 });
  texto(s, "Quem oferece a vaga de creche em 2024", 7.6, 1.7, 5.1, 0.35, { fonte: F.forte, tam: 14, cor: COR.tinta });
  ret(s, 7.6, 2.3, 5.1 * conveniada, 0.7, COR.petroleo, { ordem: 4, efeito: "wipeL" });
  ret(s, 7.6 + 5.1 * conveniada, 2.3, 5.1 * (1 - conveniada), 0.7, COR.tijolo, { ordem: 5, efeito: "wipeL" });
  texto(s, pct(conveniada), 7.6, 3.15, 2.6, 0.95, { fonte: F.numero, tam: 54, cor: COR.petroleo, ordem: 4 });
  texto(s, "na rede conveniada, toda em jornada integral", 7.6, 4.1, 3.0, 0.75, { tam: 15, cor: COR.texto, ordem: 4 });
  texto(s, pct(1 - conveniada), 10.75, 3.15, 1.95, 0.95, { fonte: F.numero, tam: 54, cor: COR.tijolo, ordem: 5 });
  texto(s, "na rede direta", 10.75, 4.1, 1.95, 0.75, { tam: 15, cor: COR.texto, ordem: 5 });
  texto(s, "Com isso, a equipe compara abrir uma unidade direta com ampliar um convênio.", 7.6, 5.15, 5.1, 0.8,
    { fonte: F.titulo, tam: 17, cor: COR.tinta, ordem: 6 });
  fonte(s, "Turmas em funcionamento e matrículas ativas em 30 de junho; rede e jornada das matrículas de creche. Fonte: SME-SP; cálculo do grupo.");
}

// 13. Pergunta 5
{
  const s = novoSlide(4, 35,
    "A última pergunta evita um erro caro: onde a fila de creche é maior, os alunos abandonam mais a escola? " +
    `Nas 13 Diretorias, a relação troca de sinal de um ano para outro, de ${decimal(corrMin, 2)} a ${decimal(corrMax, 2)}. ` +
    "Ou seja, não há uma relação estável. O CrecheMap evita que uma política seja desenhada em cima de uma suposição.",
    { titulo: "A última pergunta: fila de creche e abandono escolar andam juntos?" });
  const zero = 3.95;
  const escala = 3.0;
  filete(s, 0.6, zero, 8.0, 0, COR.tinta, { pt: 1 });
  corr.forEach((c, i) => {
    const x = 0.85 + i * 0.78;
    const altura = Math.max(0.03, Math.abs(c.correlacao) * escala);
    const positivo = c.correlacao >= 0;
    ret(s, x, positivo ? zero - altura : zero, 0.5, altura, positivo ? COR.petroleo : COR.tijolo,
      { ordem: 1, efeito: positivo ? "wipeU" : "fade" });
    texto(s, decimal(c.correlacao, 2), x - 0.2, positivo ? zero - altura - 0.32 : zero + altura + 0.04, 0.9, 0.28,
      { tam: 11, alinhar: "center", cor: positivo ? COR.petroleo : COR.tijolo, ordem: 2 });
    texto(s, String(c.ano), x - 0.2, 5.75, 0.9, 0.3, { tam: 11, alinhar: "center", cor: COR.suave });
  });
  texto(s, "Não de forma estável", 9.1, 1.85, 3.6, 1.0, { fonte: F.titulo, tam: 28, cor: COR.petroleo, ordem: 3 });
  texto(s, `A relação entre a fila de creche e o abandono no fundamental troca de sinal de um ano para outro (de ${decimal(corrMin, 2)} a ${decimal(corrMax, 2)}).`,
    9.1, 2.9, 3.6, 1.5, { tam: 15, cor: COR.texto, ordem: 3 });
  texto(s, "O CrecheMap evita política desenhada sobre suposição.", 9.1, 4.6, 3.6, 0.9, { fonte: F.forte, tam: 15, cor: COR.tinta, ordem: 4 });
  fonte(s, "Correlação, nas 13 Diretorias, entre a fila de creche por mil matrículas e a taxa de abandono no fundamental. Fonte: SME-SP; cálculo do grupo.");
}

// 14. O que a prefeitura ganha e a proposta
{
  const s = novoSlide(4, 45,
    "Resumindo o que a prefeitura ganha: respostas em segundos, porque as oito consultas prontas levam 0,42 segundo, somadas; números conferidos, com 14 checagens a cada atualização; " +
    "nenhum custo de licença, porque as ferramentas são abertas e gratuitas, e o custo é o da equipe que opera o CrecheMap; e um único comando que atualiza tudo em cerca de dez minutos. " +
    "Tudo isso já foi testado com os dados reais de São Paulo, a cidade que publica as três bases. O próximo passo é São Carlos.",
    { escuro: true, titulo: "O que a prefeitura ganha com o CrecheMap" });
  const ganhos = [
    ["0,42 s", "para as oito consultas prontas, somadas"],
    ["14", "checagens de qualidade a cada atualização"],
    ["R$ 0", "de licença: ferramentas abertas e gratuitas"],
    ["10 min", "para atualizar tudo, do download às respostas"],
  ];
  ganhos.forEach(([n, l], i) => {
    const x = 0.6 + i * 3.1;
    if (i > 0) filete(s, x - 0.25, 1.9, 0, 2.2, COR.salvia, { transparencia: 50 });
    texto(s, n, x, 1.75, 2.8, 1.05, { fonte: F.numero, tam: 50, cor: COR.tijoloNoite, ordem: 1 + i });
    texto(s, l, x, 2.85, 2.7, 1.0, { tam: 15, cor: COR.claroNoite, ordem: 1 + i });
  });
  ret(s, 0, 4.55, 13.333, 1.75, COR.tijoloNoite, { ordem: 5 });
  texto(s, "Testado em São Paulo", 0.6, 4.7, 6, 0.4, { fonte: F.titulo, tam: 16, cor: COR.noite, ordem: 5 });
  texto(s, "Tudo isso já funciona com os dados reais de São Paulo, a cidade que publica as três bases. O próximo passo é São Carlos.",
    0.6, 5.1, 12.1, 1.05, { fonte: F.forte, tam: 21, cor: COR.noite, valign: "middle", ordem: 5 });
}

// 16. De São Paulo para São Carlos: o que se reaproveita, o que se adapta e a proposta
{
  const s = novoSlide(4, 50,
    "São Paulo foi o nosso campo de teste porque publica, em dados abertos, a fila, as matrículas e as turmas. Mas o nosso foco é São Carlos. " +
    "O desenho do data warehouse e as consultas serão reaproveitados; o que será adaptado é a leitura das bases da cidade, e as checagens serão ajustadas a elas. " +
    "A população já existe: o Censo 2022 do IBGE abrange São Carlos. As matrículas por escola e etapa serão obtidas do Censo Escolar do INEP ou do sistema da Secretaria. " +
    "A fila será obtida da lista de espera da Secretaria Municipal de Educação. E, no lugar de distritos e Diretorias, serão usados os bairros ou as regiões da cidade. " +
    "Por isso a nossa proposta é um piloto de três meses com a Secretaria Municipal de Educação de São Carlos.",
    { titulo: "De São Paulo para São Carlos" });
  texto(s, "Testado em São Paulo", 0.6, 1.65, 4.2, 0.4, { fonte: F.titulo, tam: 18, cor: COR.petroleo, ordem: 1 });
  texto(s, "Com os dados abertos da maior cidade do país: 13,4 milhões de matrículas, 44 meses de fila e o Censo 2022. O desenho do data warehouse e as consultas serão reaproveitados; as checagens serão ajustadas às bases da cidade.",
    0.6, 2.1, 4.1, 2.3, { tam: 15, cor: COR.texto, entrelinha: 1.1, ordem: 1 });
  filete(s, 5.05, 1.7, 0, 3.15, COR.linha);
  texto(s, "O que será adaptado em São Carlos", 5.4, 1.65, 7.3, 0.4, { fonte: F.titulo, tam: 18, cor: COR.tijolo, ordem: 2 });
  const trocas = [
    ["População", "Censo 2022 do IBGE, que já abrange São Carlos"],
    ["Matrículas", "Censo Escolar do INEP, por escola e etapa, ou o sistema da Secretaria"],
    ["Fila", "lista de espera da Secretaria Municipal de Educação"],
    ["Território", "bairros ou regiões da cidade, no lugar de distritos e Diretorias"],
  ];
  trocas.forEach(([rotulo, frase], i) => {
    const y = 2.12 + i * 0.68;
    filete(s, 5.4, y, 7.3, 0, COR.linha, { ordem: 2 + i });
    texto(s, rotulo, 5.4, y + 0.1, 1.6, 0.5, { fonte: F.forte, tam: 15, cor: COR.tinta, ordem: 2 + i });
    texto(s, frase, 7.0, y + 0.1, 5.7, 0.55, { tam: 15, cor: COR.texto, ordem: 2 + i });
  });
  ret(s, 0, 5.0, 13.333, 1.35, COR.tijolo, { ordem: 6 });
  texto(s, "Nossa proposta", 0.6, 5.1, 6, 0.35, { fonte: F.titulo, tam: 15, cor: COR.papel, ordem: 6 });
  texto(s, "Um piloto de três meses com a Secretaria Municipal de Educação de São Carlos.",
    0.6, 5.45, 12.1, 0.75, { fonte: F.forte, tam: 22, cor: COR.papel, valign: "middle", ordem: 6 });
}

// 15. Fechamento: de volta à Renata
{
  const s = novoSlide(4, 40,
    `Voltamos à Renata. Ela começou com ${filaDreRenata} crianças na fila e uma pergunta: onde abrir a próxima turma? ` +
    `Com o CrecheMap, ela tem por onde começar: ${nome(menorOferta.distrito)}, com ${menorOferta.fila} crianças na fila e apenas ${decimal(menorOferta.matriculas_por_100_criancas, 0)} matrículas por 100 crianças. ` +
    "Em São Carlos, a mesma pergunta terá resposta com os dados da cidade. " +
    "O CrecheMap ajuda a decidir onde abrir a próxima vaga de creche, com os dados que a prefeitura já publica. Obrigado. Estamos à disposição para as perguntas.",
    { escuro: true });
  retrato(s, 10.45, 0.95, 2.3, 1);
  texto(s, "De volta à Renata", 0.6, 1.1, 8, 0.4, { fonte: F.forte, tam: 16, cor: COR.tijoloNoite });
  texto(s, `Ela já tem por onde começar: ${nome(menorOferta.distrito)}, com ${menorOferta.fila} crianças na fila e ${decimal(menorOferta.matriculas_por_100_criancas, 0)} matrículas por 100 crianças.`,
    0.6, 1.6, 9.5, 1.9, { fonte: F.titulo, tam: 32, cor: COR.papel, entrelinha: 1.0, ordem: 1 });
  texto(s, "Em São Carlos, a mesma pergunta terá resposta com os dados da cidade. O CrecheMap ajuda a decidir onde abrir a próxima vaga de creche.",
    0.6, 3.6, 10.5, 1.1, { tam: 21, cor: COR.claroNoite, ordem: 2 });
  ping(s, 0.78, 5.27, COR.tijoloNoite, { d: 0.18, ordem: 3 });
  texto(s, "Obrigado. Perguntas?", 1.25, 4.95, 8, 0.7, { fonte: F.titulo, tam: 30, cor: COR.tijoloNoite, ordem: 3 });
  texto(s, "Kevenn Laranjeira de Oliveira · Thiago Rodrigues Gouveia da Silva · Daniel Afonso Borges dos Santos · Luís Antônio Arruda Soares",
    0.6, 6.05, 12.1, 0.4, { tam: 13, cor: COR.salvia });
}

// ------------------------------------------------------------------ conferência
for (const [bloco, seg] of Object.entries(minutosDoBloco)) {
  if (seg !== 225) throw new Error(`bloco ${bloco} soma ${seg} s, e não 225 s (3 min 45 s)`);
}
if (numero !== TOTAL_SLIDES) throw new Error(`o pitch tem ${numero} slides, e não ${TOTAL_SLIDES}`);

// ------------------------------------------------------------------ tema, transições e animações
// O pptxgenjs não escreve as cores do tema, transições nem animações: entram no XML depois de gerado.
const PALETA_TEMA = { dk2: COR.noite, lt2: COR.papel, accent1: COR.petroleo, accent2: COR.tijolo, accent3: COR.salvia,
  accent4: COR.areia, accent5: COR.petroleoNoite, accent6: COR.tijoloNoite };
const PASSO_MS = 300;     // intervalo entre um grupo e o seguinte
const DURACAO_MS = 450;   // duração de cada entrada
const EFEITOS = {
  fade: { preset: 10, subtipo: 0, filtro: "fade" },
  wipeL: { preset: 22, subtipo: 8, filtro: "wipe(left)" },
  wipeU: { preset: 22, subtipo: 4, filtro: "wipe(up)" },
};
const TRANSICOES = { fade: '<p:transition spd="med"><p:fade/></p:transition>',
  push: '<p:transition spd="slow"><p:push dir="u"/></p:transition>' };

function tempos(alvos) {
  const grupos = [...new Set(alvos.map((a) => a.ordem))].sort((a, b) => a - b);
  let id = 3;
  const efeitos = [];
  grupos.forEach((g, i) => {
    for (const a of alvos.filter((x) => x.ordem === g)) {
      const e = EFEITOS[a.efeito];
      const [externo, efeito, visivel, entrada] = [++id, ++id, ++id, ++id];
      efeitos.push(
        `<p:par><p:cTn id="${externo}" fill="hold"><p:stCondLst><p:cond delay="${i * PASSO_MS}"/></p:stCondLst><p:childTnLst>` +
        `<p:par><p:cTn id="${efeito}" presetID="${e.preset}" presetClass="entr" presetSubtype="${e.subtipo}" fill="hold" grpId="0" nodeType="withEffect">` +
        `<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +
        `<p:set><p:cBhvr><p:cTn id="${visivel}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>` +
        `<p:tgtEl><p:spTgt spid="${a.id}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>` +
        `</p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>` +
        `<p:animEffect transition="in" filter="${e.filtro}"><p:cBhvr><p:cTn id="${entrada}" dur="${DURACAO_MS}"/>` +
        `<p:tgtEl><p:spTgt spid="${a.id}"/></p:tgtEl></p:cBhvr></p:animEffect>` +
        `</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`);
    }
  });
  const construcao = alvos.map((a) => `<p:bldP spid="${a.id}" grpId="0" animBg="1"/>`).join("");
  return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>` +
    `<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>` +
    `<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>` +
    `</p:stCondLst><p:childTnLst>${efeitos.join("")}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn>` +
    `<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>` +
    `<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>` +
    `</p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>${construcao}</p:bldLst></p:timing>`;
}

async function finalizar(buffer) {
  const JSZip = require(require.resolve("jszip", { paths: [path.dirname(require.resolve(MODULO_PPTX))] }));
  const zip = await JSZip.loadAsync(buffer);
  const tema = "ppt/theme/theme1.xml";
  let xmlTema = await zip.file(tema).async("string");
  for (const [nomeCor, cor] of Object.entries(PALETA_TEMA)) {
    xmlTema = xmlTema.replace(new RegExp(`<a:${nomeCor}>\\s*<a:srgbClr val="[0-9A-Fa-f]{6}"\\s*/>\\s*</a:${nomeCor}>`),
      `<a:${nomeCor}><a:srgbClr val="${cor}"/></a:${nomeCor}>`);
  }
  zip.file(tema, xmlTema);
  const slides = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  for (const arquivo of slides) {
    const indice = Number(arquivo.match(/slide(\d+)\.xml$/)[1]);
    let xml = await zip.file(arquivo).async("string");
    const alvos = [...xml.matchAll(/<p:(?:sp|pic)>\s*<p:nv(?:Sp|Pic)Pr>\s*<p:cNvPr id="(\d+)" name="(fade|wipeL|wipeU):(\d+):/g)]
      .map((m) => ({ id: m[1], efeito: m[2], ordem: Number(m[3]) }));
    const extra = `${TRANSICOES[transicoes[indice]]}${alvos.length ? tempos(alvos) : ""}`;
    if (!xml.includes("</p:clrMapOvr>")) throw new Error(`${arquivo}: sem clrMapOvr para inserir a transição`);
    xml = xml.replace("</p:clrMapOvr>", `</p:clrMapOvr>${extra}`);
    zip.file(arquivo, xml);
  }
  // entradas de pasta no ZIP atrapalham a abertura pelo OneDrive e pelo SharePoint
  // (zip.remove apagaria a pasta inteira; aqui é removida apenas a entrada da pasta)
  for (const [nomeEntrada, entrada] of Object.entries(zip.files)) if (entrada.dir) delete zip.files[nomeEntrada];
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

const destino = process.argv[2] || path.join(AQUI, "apresentacao-projeto2.pptx");
pres.write({ outputType: "nodebuffer" })
  .then(finalizar)
  .then((buffer) => { fs.writeFileSync(destino, buffer); console.log(`gravado: ${path.relative(process.cwd(), destino)}`); });
