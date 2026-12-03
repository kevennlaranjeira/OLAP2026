// Gera docs/apresentacao2/apresentacao-projeto2.pptx, o pitch do Projeto 2 (15 minutos).
// Requer Node e pptxgenjs:  npm install pptxgenjs  e depois  node docs/apresentacao2/gerar.js
// Os números vêm de dados.json, gravado por dados_pitch.py a partir das consultas e do banco.
// Cada slide declara quem apresenta e o tempo previsto; os quatro blocos somam 3 min 45 s cada.
//
// Sistema visual igual ao do Projeto 1: azul-ardósia dominante, cobalto para dados, âmbar como
// único acento; cartões arredondados com sombra leve; número da página no rodapé.
"use strict";
const fs = require("fs");
const path = require("path");
const pptxgen = require(process.env.PPTXGENJS || "pptxgenjs");

const AQUI = __dirname;
const D = JSON.parse(fs.readFileSync(path.join(AQUI, "dados.json"), "utf8"));
const TOTAL_SLIDES = 15;

const COR = {
  tinta: "1B2A4A", cobalto: "2E5EAA", ambar: "F2A541", ambarTexto: "8A5300",
  nevoa: "EEF2F8", borda: "D6E0F0", texto: "1F2937", suave: "566175",
  branco: "FFFFFF", claroNoEscuro: "C9D3E6", ambarClaro: "FFF4E0",
};
const FONTE = "Calibri";
const BLOCO = {
  1: ["Kevenn", "O problema"], 2: ["Thiago", "A solução"],
  3: ["Daniel", "O Radar em ação"], 4: ["Luís", "O que a prefeitura ganha"],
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
const ipiranga = D.fila_jun2024_distritos_da_dre_maior;
const top10 = D.fila_jun2024_top10_distritos;
const media = D.oferta_municipio.por_100;
const abaixoDaMedia = top10.filter((d) => d.matriculas_por_100_criancas < media);
const menorOferta = [...top10].sort((a, b) => a.matriculas_por_100_criancas - b.matriculas_por_100_criancas)[0];
const turmaMun = (ano) => D.criancas_por_turma_creche.find((t) => t.ano === ano && t.nivel === "MUNICIPIO").alunos_por_turma;
const turmasDre2024 = D.criancas_por_turma_creche.filter((t) => t.ano === 2024 && t.nivel === "DRE");
const rede2024 = D.rede_creche.filter((r) => r.ano === 2024);
const conveniada = rede2024.filter((r) => r.rede === "CONVENIADA").reduce((s, r) => s + r.participacao_no_ano, 0);
const corr = D.correlacao_fila_abandono;
const corrMin = Math.min(...corr.map((c) => c.correlacao));
const corrMax = Math.max(...corr.map((c) => c.correlacao));

// ------------------------------------------------------------------ apresentação e layouts
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13,33 x 7,5 polegadas
pres.title = "Radar da Vaga: para decidir onde abrir a próxima vaga de creche em São Paulo";
pres.author = "Grupo 7, SCC0245";
pres.theme = { headFontFace: FONTE, bodyFontFace: FONTE };

function layout(nomeLayout, fundo, corRodape, corNumero) {
  pres.defineSlideMaster({
    title: nomeLayout,
    background: { color: fundo },
    objects: [
      { text: { text: "SCC0245 · Grupo 7 · Radar da Vaga", options: {
        x: 0.6, y: 7.02, w: 7.5, h: 0.3, fontFace: FONTE, fontSize: 10, color: corRodape, margin: 0 } } },
      { text: { text: `/ ${TOTAL_SLIDES}`, options: {
        x: 12.31, y: 7.0, w: 0.5, h: 0.32, fontFace: FONTE, fontSize: 11, color: corRodape, margin: 0, valign: "middle" } } },
    ],
    slideNumber: { x: 11.79, y: 7.0, w: 0.5, h: 0.32, fontFace: FONTE, fontSize: 11, bold: true, color: corNumero, align: "right" },
  });
}
layout("CLARO", COR.branco, COR.suave, COR.cobalto);
layout("ESCURO", COR.tinta, COR.claroNoEscuro, COR.ambar);

// ------------------------------------------------------------------ utilitários
const sombra = () => ({ type: "outer", blur: 8, offset: 2, angle: 90, color: "1B2A4A", opacity: 0.14 });
let secaoAtual = 0;
const minutosDoBloco = { 1: 0, 2: 0, 3: 0, 4: 0 };

function novoSlide(bloco, segundos, notas, opcoes = {}) {
  if (bloco !== secaoAtual) {
    pres.addSection({ title: `Bloco ${bloco} · ${BLOCO[bloco][0]} · ${BLOCO[bloco][1]}` });
    secaoAtual = bloco;
  }
  const s = pres.addSlide({ masterName: opcoes.escuro ? "ESCURO" : "CLARO",
    sectionTitle: `Bloco ${bloco} · ${BLOCO[bloco][0]} · ${BLOCO[bloco][1]}` });
  minutosDoBloco[bloco] += segundos;
  const tempo = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
  s.addNotes(`Apresenta: ${BLOCO[bloco][0]} (bloco ${bloco} de 4). Tempo previsto: ${tempo}.\n\n${notas}`);
  if (opcoes.titulo) {
    texto(s, opcoes.etiqueta || BLOCO[bloco][1].toUpperCase(), 0.6, 0.38, 12.1, 0.3,
      { tam: 12, negrito: true, espacamento: 1, cor: opcoes.escuro ? COR.ambar : COR.cobalto });
    texto(s, opcoes.titulo, 0.6, 0.7, 12.1, 0.8,
      { tam: 32, negrito: true, cor: opcoes.escuro ? COR.branco : COR.tinta, valign: "middle" });
  }
  return s;
}

function texto(s, conteudo, x, y, w, h, opcoes = {}) {
  s.addText(conteudo, {
    x, y, w, h, fontFace: FONTE, fontSize: opcoes.tam || 16, bold: Boolean(opcoes.negrito),
    italic: Boolean(opcoes.italico), color: opcoes.cor || COR.texto, align: opcoes.alinhar || "left",
    valign: opcoes.valign || "top", margin: 0, isTextBox: true, paraSpaceAfter: opcoes.espaco || 0,
    charSpacing: opcoes.espacamento, lineSpacingMultiple: opcoes.entrelinha,
  });
}

function cartao(s, x, y, w, h, opcoes = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.12,
    fill: { color: opcoes.fundo || COR.branco },
    line: { color: opcoes.borda || opcoes.fundo || COR.borda, width: 0.75 },
    shadow: opcoes.semSombra ? undefined : sombra(),
  });
}

function selo(s, x, y, rotulo, opcoes = {}) {
  const d = opcoes.d || 0.55;
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: opcoes.fundo || COR.ambar },
    line: { color: opcoes.fundo || COR.ambar } });
  texto(s, rotulo, x, y, d, d, { tam: opcoes.tam || 18, negrito: true, cor: opcoes.cor || COR.tinta,
    alinhar: "center", valign: "middle" });
}

function fonte(s, conteudo, escuro = false) {
  texto(s, conteudo, 0.6, 6.62, 12.1, 0.3, { tam: 10, italico: true, cor: escuro ? COR.claroNoEscuro : COR.suave });
}

function destaque(s, numero, legenda, x, y, w, opcoes = {}) {
  texto(s, numero, x, y, w, 0.85, { tam: opcoes.tamNumero || 44, negrito: true,
    cor: opcoes.corNumero || (opcoes.escuro ? COR.ambar : COR.cobalto) });
  texto(s, legenda, x, y + 0.85, w, opcoes.hLegenda || 0.9, { tam: opcoes.tamLegenda || 15,
    cor: opcoes.escuro ? COR.claroNoEscuro : COR.texto });
}

// gráfico de barras com o mesmo estilo em todo o deck
function barras(s, rotulos, valores, x, y, w, h, opcoes = {}) {
  s.addChart(pres.charts.BAR, [{ name: opcoes.serie || "valor", labels: rotulos, values: valores }], {
    x, y, w, h, barDir: opcoes.horizontal ? "bar" : "col", barGapWidthPct: opcoes.espaco || 45,
    chartColors: [opcoes.cor || COR.cobalto], invertedColors: opcoes.corNegativa ? [opcoes.corNegativa] : undefined,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: opcoes.formato || "#,##0",
    dataLabelFontFace: FONTE, dataLabelFontSize: opcoes.tamRotulo || 12, dataLabelColor: opcoes.corRotulo || COR.texto,
    catAxisLabelFontFace: FONTE, catAxisLabelFontSize: opcoes.tamEixo || 12, catAxisLabelColor: opcoes.corEixo || COR.suave,
    catAxisLineShow: false, catAxisLabelPos: opcoes.eixoEmbaixo ? "low" : undefined,
    valAxisHidden: true, valAxisMinVal: opcoes.min, valAxisMaxVal: opcoes.max,
    valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false,
  });
}

function rosca(s, rotulos, valores, cores, x, y, w, h) {
  s.addChart(pres.charts.DOUGHNUT, [{ name: "parte", labels: rotulos, values: valores }], {
    x, y, w, h, holeSize: 58, chartColors: cores, showPercent: true, showValue: false, showLegend: true,
    legendPos: "b", legendFontFace: FONTE, legendFontSize: 13, legendColor: COR.texto,
    dataLabelColor: COR.branco, dataLabelFontFace: FONTE, dataLabelFontSize: 15, dataLabelFormatCode: "0%",
  });
}

// ================================================================== BLOCO 1 · KEVENN · O PROBLEMA

// 1. Capa
{
  const s = novoSlide(1, 20,
    "Olá. Somos o Grupo 7 e viemos apresentar o Radar da Vaga, uma ferramenta que ajuda a prefeitura a decidir onde abrir a próxima vaga de creche, usando dados que ela própria já publica.",
    { escuro: true });
  texto(s, "SCC0245 · PROCESSAMENTO ANALÍTICO DE DADOS · GRUPO 7", 0.6, 1.05, 9, 0.3,
    { tam: 13, negrito: true, espacamento: 1, cor: COR.ambar });
  texto(s, "Radar da Vaga", 0.6, 1.55, 8.6, 1.2, { tam: 60, negrito: true, cor: COR.branco });
  texto(s, "Para decidir onde abrir a próxima vaga de creche em São Paulo, com os dados que a prefeitura já publica",
    0.6, 2.85, 8.2, 1.3, { tam: 24, cor: COR.claroNoEscuro, entrelinha: 1.1 });
  // o radar: três círculos concêntricos e a vaga encontrada
  [3.6, 2.6, 1.6].forEach((d, i) => {
    s.addShape(pres.shapes.OVAL, { x: 10.85 - d / 2, y: 3.0 - d / 2, w: d, h: d,
      fill: { color: COR.cobalto, transparency: 70 + i * 6 }, line: { color: COR.cobalto, width: 1.25 } });
  });
  s.addShape(pres.shapes.LINE, { x: 10.85, y: 1.2, w: 0, h: 3.6, line: { color: COR.claroNoEscuro, width: 0.75, transparency: 60 } });
  s.addShape(pres.shapes.LINE, { x: 9.05, y: 3.0, w: 3.6, h: 0, line: { color: COR.claroNoEscuro, width: 0.75, transparency: 60 } });
  s.addShape(pres.shapes.OVAL, { x: 11.5, y: 2.2, w: 0.34, h: 0.34, fill: { color: COR.ambar }, line: { color: COR.ambar } });
  texto(s, "Kevenn Laranjeira de Oliveira · Thiago Rodrigues Gouveia da Silva\nDaniel Afonso Borges dos Santos · Luís Antônio Arruda Soares",
    0.6, 5.35, 10, 0.75, { tam: 15, cor: COR.branco, entrelinha: 1.15 });
  texto(s, "São Carlos, dezembro de 2026", 0.6, 6.25, 6, 0.3, { tam: 12, cor: COR.claroNoEscuro });
}

// 2. A queda da fila
{
  const s = novoSlide(1, 55,
    `Em dez anos, São Paulo fez um trabalho enorme: a fila de creche de junho caiu de ${milhar(fila2015.fila)} crianças em 2015 para ${milhar(fila2024.fila)} em 2024, uma queda de ${pct(queda)}. ` +
    `Mas ${milhar(fila2024.fila)} crianças ainda esperavam, e cada uma é uma família à espera de vaga. ` +
    "A fila que restou depende de onde a vaga é aberta, como mostra o próximo slide, e é para ela que o Radar foi feito.",
    { escuro: true, titulo: `Em dez anos, a fila de creche caiu ${pct(queda)}`, etiqueta: "O PROBLEMA" });
  barras(s, fila.map((f) => String(f.ano)), fila.map((f) => f.fila), 0.45, 1.65, 8.1, 4.85,
    { cor: COR.claroNoEscuro, corRotulo: COR.branco, corEixo: COR.claroNoEscuro, tamRotulo: 12, tamEixo: 13 });
  cartao(s, 8.85, 1.85, 3.85, 4.3, { fundo: "24365C", borda: "24365C", semSombra: true });
  texto(s, `${milhar(fila2015.fila)} em 2015`, 9.15, 2.1, 3.3, 0.45, { tam: 18, cor: COR.claroNoEscuro });
  texto(s, milhar(fila2024.fila), 9.15, 2.6, 3.3, 1.0, { tam: 60, negrito: true, cor: COR.ambar });
  texto(s, "crianças ainda esperavam vaga de creche em junho de 2024", 9.15, 3.65, 3.3, 0.9,
    { tam: 17, cor: COR.branco });
  texto(s, "A fila que restou depende de onde a vaga é aberta.",
    9.15, 4.7, 3.3, 1.2, { tam: 15, italico: true, cor: COR.claroNoEscuro });
  fonte(s, "Fila de creche em junho de cada ano. Fonte: SME-SP, Demanda Registrada e Matrículas; cálculo do grupo.", true);
}

// 3. Falta vaga no lugar certo
{
  const s = novoSlide(1, 55,
    `Olhe quem está nessa fila. ${milhar(esp.com_opcao)} das ${milhar(esp.total)} crianças, quase sete em cada dez, esperam por uma unidade específica que a família escolheu. ` +
    `As outras ${milhar(esp.sem_opcao)} aceitam qualquer unidade, e nenhuma delas esperava havia mais de 30 dias. ` +
    "Ou seja: para quem aceita qualquer unidade, a espera é de até 30 dias. O que falta é vaga na unidade que a família escolheu, e por isso a pergunta passa a ser onde abrir.",
    { titulo: "Falta vaga no lugar certo", etiqueta: "O PROBLEMA" });
  rosca(s, ["Esperam uma unidade específica", "Aceitam qualquer unidade"], [esp.com_opcao, esp.sem_opcao],
    [COR.cobalto, COR.ambar], 0.5, 1.6, 5.6, 4.9);
  cartao(s, 6.6, 1.75, 6.1, 1.55);
  destaque(s, milhar(esp.com_opcao), "esperam por uma unidade específica, escolhida pela família", 6.9, 1.85, 5.6,
    { tamNumero: 38, hLegenda: 0.5 });
  cartao(s, 6.6, 3.5, 6.1, 1.55);
  destaque(s, milhar(esp.sem_opcao), "aceitam qualquer unidade, e nenhuma esperava havia mais de 30 dias", 6.9, 3.6, 5.6,
    { tamNumero: 38, hLegenda: 0.5, corNumero: COR.ambarTexto });
  cartao(s, 6.6, 5.25, 6.1, 1.15, { fundo: COR.nevoa, borda: COR.nevoa, semSombra: true });
  texto(s, "O desafio deixou de ser abrir vaga em qualquer lugar. Agora é saber onde abrir.", 6.9, 5.4, 5.6, 0.85,
    { tam: 17, negrito: true, cor: COR.tinta, valign: "middle" });
  fonte(s, "Fila de creche em junho de 2024. Fonte: SME-SP, Demanda Registrada e Matrículas; cálculo do grupo.");
}

// 4. A dor: três bases que não conversam
{
  const s = novoSlide(1, 55,
    "Para saber onde abrir, o gestor precisa combinar quem está na fila, quem já tem vaga e quantas crianças moram em cada lugar. " +
    "Nos dados públicos, isso está em três bases diferentes, publicadas em formatos que não conversam entre si. " +
    "Sem regras de limpeza, os números enganam: em junho de 2022, 38.869 matrículas de creche pareciam ativas sem estar, porque transferências foram publicadas sem data de fim. " +
    "Um número assim faz a oferta parecer maior do que é, e a vaga pode deixar de ser aberta onde falta.",
    { titulo: "Saber onde abrir exige combinar três bases que não conversam", etiqueta: "O PROBLEMA" });
  const bases = [
    ["Fila", "Planilha por distrito, publicada em sete formatos diferentes ao longo dos anos"],
    ["Matrículas", "13,4 milhões de registros; de 2022 a 2024, o código da escola é publicado corrompido"],
    ["População", "Censo do IBGE, por setor censitário e em faixas de cinco anos de idade"],
  ];
  bases.forEach(([titulo, desc], i) => {
    const x = 0.6 + i * 4.1;
    cartao(s, x, 1.75, 3.85, 2.75);
    selo(s, x + 0.3, 2.0, String(i + 1));
    texto(s, titulo, x + 1.05, 2.03, 2.6, 0.5, { tam: 22, negrito: true, cor: COR.tinta, valign: "middle" });
    texto(s, desc, x + 0.3, 2.8, 3.25, 1.5, { tam: 16, cor: COR.texto });
  });
  cartao(s, 0.6, 4.8, 12.1, 1.55, { fundo: COR.ambarClaro, borda: COR.ambar, semSombra: true });
  texto(s, "38.869", 0.95, 4.95, 2.6, 1.2, { tam: 44, negrito: true, cor: COR.ambarTexto, valign: "middle" });
  texto(s, "matrículas de creche pareciam ativas em junho de 2022 sem estar, porque transferências foram publicadas sem data de fim. Um número assim faz a oferta parecer maior do que é.",
    3.55, 4.95, 8.85, 1.25, { tam: 16, cor: COR.texto, valign: "middle" });
  fonte(s, "Fontes: SME-SP (Microdados de Matrículas; Demanda Registrada e Matrículas) e IBGE (Censo 2022); medições do grupo.");
}

// 5. As perguntas do gestor
{
  const s = novoSlide(1, 40,
    "Com base no que um gestor precisa saber para decidir onde abrir vaga, definimos cinco perguntas. " +
    "Guardem essas cinco perguntas: cada uma volta daqui a pouco, respondida com dado real. Agora o Thiago apresenta a solução.",
    { escuro: true, titulo: "Cinco perguntas que o gestor precisa responder", etiqueta: "O PROBLEMA" });
  const perguntas = [
    "Onde a fila de creche se concentra?",
    "Em que distritos há menos matrícula por criança residente?",
    "Quantas crianças há em cada turma de creche?",
    "Quem oferece a vaga de creche?",
    "Fila de creche e abandono escolar andam juntos?",
  ];
  perguntas.forEach((p, i) => {
    const y = 1.8 + i * 0.95;
    selo(s, 0.8, y, String(i + 1), { d: 0.62, tam: 20 });
    texto(s, p, 1.7, y, 10.8, 0.62, { tam: 22, cor: COR.branco, valign: "middle" });
  });
}

// ================================================================== BLOCO 2 · THIAGO · A SOLUÇÃO

// 6. O produto
{
  const s = novoSlide(2, 65,
    "Para responder a essas perguntas, criamos o Radar da Vaga. Ele reúne as três bases públicas em um único lugar, confere os dados a cada atualização e entrega as respostas em tabelas e gráficos. " +
    "Por trás, há um data warehouse, um banco organizado para análise, mas o gestor não precisa conhecê-lo: as respostas das cinco perguntas ficam prontas a cada atualização. Uma pergunta nova exige escrever uma consulta nova sobre o mesmo banco.",
    { titulo: "Apresentamos o Radar da Vaga", etiqueta: "A SOLUÇÃO" });
  texto(s, "Uma base única, com as três fontes públicas da cidade, conferida a cada atualização, que responde às perguntas do gestor com tabelas e gráficos.",
    0.6, 1.9, 5.6, 3.2, { tam: 26, negrito: true, cor: COR.tinta, entrelinha: 1.1 });
  const valores = [
    ["Tudo em um lugar", "Fila, matrícula e população combinadas por distrito, etapa de ensino e data"],
    ["Conferido", "14 checagens automáticas a cada atualização dos dados"],
    ["Rápido", "As oito consultas prontas levam 0,42 segundo, somadas"],
  ];
  valores.forEach(([t, d], i) => {
    const y = 1.75 + i * 1.6;
    cartao(s, 6.7, y, 6.0, 1.4);
    selo(s, 6.95, y + 0.42, String(i + 1));
    texto(s, t, 7.75, y + 0.18, 4.7, 0.45, { tam: 19, negrito: true, cor: COR.tinta });
    texto(s, d, 7.75, y + 0.65, 4.75, 0.7, { tam: 15, cor: COR.texto });
  });
}

// 7. Como funciona
{
  const s = novoSlide(2, 75,
    "Funciona em três passos e um comando. Primeiro, o Radar busca os arquivos no portal de dados abertos da prefeitura e no IBGE. " +
    "Depois, limpa e confere: acerta nomes escritos de jeitos diferentes, datas em cinco formatos e o código da escola, que foi publicado corrompido de 2022 a 2024. " +
    "Por fim, responde às perguntas. Do download às respostas, o processo inteiro leva cerca de dez minutos em um computador comum.",
    { titulo: "Como funciona: três passos e um comando", etiqueta: "A SOLUÇÃO" });
  const passos = [
    ["Busca", "Baixa os arquivos do portal de dados abertos da prefeitura e do IBGE"],
    ["Limpa e confere", "Acerta nomes, datas e códigos e faz 14 checagens de qualidade"],
    ["Responde", "Entrega as respostas das perguntas do gestor, em tabelas e gráficos"],
  ];
  passos.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.15;
    cartao(s, x, 1.75, 3.7, 2.35);
    selo(s, x + 0.3, 1.98, String(i + 1));
    texto(s, t, x + 1.05, 1.98, 2.5, 0.55, { tam: 21, negrito: true, cor: COR.tinta, valign: "middle" });
    texto(s, d, x + 0.3, 2.75, 3.15, 1.2, { tam: 16, cor: COR.texto });
    if (i < 2) {
      s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 3.78, y: 2.72, w: 0.32, h: 0.42,
        fill: { color: COR.ambar }, line: { color: COR.ambar } });
    }
  });
  texto(s, "AS FONTES", 0.6, 4.4, 6, 0.3, { tam: 12, negrito: true, espacamento: 1, cor: COR.cobalto });
  const fontes = [
    ["Microdados de Matrículas", "SME-SP · 13,4 milhões de registros, de 2015 a 2024"],
    ["Demanda Registrada e Matrículas", "SME-SP · 44 meses de fila, por distrito e etapa"],
    ["Censo Demográfico 2022", "IBGE · população de 26.889 setores censitários"],
  ];
  fontes.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.15;
    cartao(s, x, 4.8, 3.7, 1.45, { fundo: COR.nevoa, borda: COR.nevoa, semSombra: true });
    texto(s, t, x + 0.25, 4.95, 3.3, 0.45, { tam: 16, negrito: true, cor: COR.tinta });
    texto(s, d, x + 0.25, 5.4, 3.3, 0.75, { tam: 14, cor: COR.texto });
  });
  fonte(s, "Do download às respostas, o processo inteiro leva cerca de 10 minutos em um computador comum.");
}

// 8. Por que confiar
{
  const s = novoSlide(2, 85,
    "Número incorreto custa caro, então o Radar se confere sozinho. As duas bases da Secretaria registram as mesmas matrículas com diferença abaixo de 1% de 2015 a 2020. " +
    "A cada atualização, 14 checagens automáticas conferem o resultado, e na carga com os dados reais nenhuma deu falha. " +
    "Quando uma fonte tem um defeito conhecido, a checagem registra um alerta, em vez de esconder o problema. " +
    "Recuperamos o código real da escola em 94,8% a 98,6% das matrículas de 2022 a 2024. Com isso, o Daniel mostra o Radar em ação.",
    { escuro: true, titulo: "Por que confiar nos números", etiqueta: "A SOLUÇÃO" });
  const provas = [
    ["menos de 1%", "de diferença entre as duas bases da Secretaria, de 2015 a 2020"],
    ["14", "checagens automáticas a cada atualização; nenhuma falhou na carga real"],
    ["13,4 milhões", "de matrículas carregadas e conferidas, de 2015 a 2024"],
    ["94,8% a 98,6%", "das matrículas de 2022 a 2024 com o código real da escola recuperado"],
  ];
  provas.forEach(([n, l], i) => {
    const x = 0.6 + (i % 2) * 6.15;
    const y = 1.8 + Math.floor(i / 2) * 2.35;
    cartao(s, x, y, 5.95, 2.1, { fundo: "24365C", borda: "24365C", semSombra: true });
    destaque(s, n, l, x + 0.35, y + 0.25, 5.3, { escuro: true, tamNumero: 40, hLegenda: 0.85 });
  });
}

// ================================================================== BLOCO 3 · DANIEL · O RADAR EM AÇÃO

// 9. Pergunta 1, visão geral
{
  const porDre = [...D.fila_jun2024_por_dre].reverse();
  const s = novoSlide(3, 70,
    "Imagine que a Secretaria vá abrir turmas de creche e precise escolher por onde começar. A primeira pergunta ao Radar é onde a fila se concentra. " +
    `Em segundos, a resposta: três Diretorias Regionais, ${tres.dres.map(nome).join(", ")}, somam ${milhar(tres.fila)} das ${milhar(fila2024.fila)} crianças, ${pct(tres.parte)} da fila da cidade.`,
    { titulo: "Pergunta 1: onde a fila de creche se concentra?", etiqueta: "O RADAR EM AÇÃO · EXEMPLO: POR ONDE COMEÇAR A ABRIR TURMAS" });
  barras(s, porDre.map((d) => nome(d.dre)), porDre.map((d) => d.fila), 0.5, 1.6, 7.9, 5.0,
    { horizontal: true, tamEixo: 13, espaco: 35 });
  cartao(s, 8.75, 1.85, 3.95, 3.6);
  texto(s, pct(tres.parte), 9.05, 2.05, 3.4, 1.0, { tam: 54, negrito: true, cor: COR.cobalto });
  texto(s, `da fila está em três Diretorias: ${tres.dres.map(nome).join(", ")}`, 9.05, 3.1, 3.4, 1.0,
    { tam: 17, cor: COR.texto });
  texto(s, `${milhar(tres.fila)} das ${milhar(fila2024.fila)} crianças`, 9.05, 4.3, 3.4, 0.5,
    { tam: 16, negrito: true, cor: COR.tinta });
  fonte(s, "Crianças na fila de creche em junho de 2024, por Diretoria Regional de Educação. Fonte: SME-SP; cálculo do grupo.");
}

// 10. Pergunta 1, ampliação
{
  const dre = nome(D.dre_com_maior_fila);
  const total = ipiranga.reduce((s, d) => s + d.fila, 0);
  const doisMaiores = ipiranga.slice(0, 2);
  const lista = [...ipiranga].reverse();
  const s = novoSlide(3, 65,
    `Mas Diretoria é uma região grande. O gestor amplia a resposta: dentro do ${dre}, onde está a fila? ` +
    `${nome(doisMaiores[0].distrito)} e ${nome(doisMaiores[1].distrito)} somam ${doisMaiores[0].fila + doisMaiores[1].fila} das ${total} crianças da Diretoria. ` +
    "Da cidade para a Diretoria e da Diretoria para o distrito, na mesma consulta.",
    { titulo: `Ampliando: dentro do ${dre}, onde está a fila?`, etiqueta: "O RADAR EM AÇÃO · AMPLIAÇÃO DA DIRETORIA COM MAIS FILA" });
  barras(s, lista.map((d) => nome(d.distrito)), lista.map((d) => d.fila), 0.5, 1.6, 7.9, 5.0,
    { horizontal: true, tamEixo: 12, espaco: 30 });
  cartao(s, 8.75, 1.85, 3.95, 3.6);
  texto(s, String(doisMaiores[0].fila + doisMaiores[1].fila), 9.05, 2.05, 3.4, 1.0, { tam: 54, negrito: true, cor: COR.cobalto });
  texto(s, `das ${total} crianças da Diretoria estão em ${nome(doisMaiores[0].distrito)} e ${nome(doisMaiores[1].distrito)}`,
    9.05, 3.1, 3.4, 1.0, { tam: 17, cor: COR.texto });
  texto(s, "Da cidade ao distrito, em segundos.", 9.05, 4.3, 3.4, 0.8, { tam: 16, negrito: true, cor: COR.tinta });
  fonte(s, `Crianças na fila de creche em junho de 2024, nos distritos da Diretoria Regional ${dre}. Fonte: SME-SP; cálculo do grupo.`);
}

// 11. Pergunta 2: fila cruzada com a população
{
  const s = novoSlide(3, 90,
    "Fila alta, sozinha, não decide. O gestor precisa saber quanta matrícula o distrito tem para as crianças que moram ali, e o Radar combina a fila com o Censo. " +
    "A matrícula e a população são de julho de 2022, data do Censo; a fila é de junho de 2024. " +
    `Dos dez distritos com mais fila, ${abaixoDaMedia.length} têm menos matrículas por criança que a média da cidade, de ${decimal(media, 0)} por 100. ` +
    `O caso mais forte é ${nome(menorOferta.distrito)}: ${menorOferta.fila} crianças na fila e apenas ${decimal(menorOferta.matriculas_por_100_criancas, 0)} matrículas por 100 crianças. ` +
    "Este é um exemplo de como o Radar ajuda a escolher; a decisão final é da Secretaria. Agora o Luís mostra o que mais o Radar responde e o que a prefeitura ganha.",
    { titulo: "Pergunta 2: onde há menos matrícula por criança residente?", etiqueta: "O RADAR EM AÇÃO · A FILA COMBINADA COM A POPULAÇÃO" });
  const cab = ["Distrito", "Na fila", "Matrículas por 100 crianças"].map((t) => ({ text: t,
    options: { bold: true, color: COR.branco, fill: { color: COR.tinta }, fontSize: 14 } }));
  const linhas = top10.map((d, i) => {
    const abaixo = d.matriculas_por_100_criancas < media;
    const forte = d.distrito === menorOferta.distrito;
    const fundo = forte ? COR.ambarClaro : (i % 2 ? COR.branco : COR.nevoa);
    return [
      { text: nome(d.distrito), options: { bold: forte, fill: { color: fundo } } },
      { text: String(d.fila), options: { align: "right", fill: { color: fundo } } },
      { text: decimal(d.matriculas_por_100_criancas), options: { align: "right", bold: abaixo,
        color: abaixo ? COR.ambarTexto : COR.texto, fill: { color: fundo } } },
    ];
  });
  s.addTable([cab, ...linhas], { x: 0.6, y: 1.65, w: 7.2, colW: [3.2, 1.6, 2.4], fontFace: FONTE, fontSize: 14,
    color: COR.texto, border: { type: "solid", color: COR.borda, pt: 0.75 }, valign: "middle",
    margin: [0.04, 0.12, 0.04, 0.12], rowH: 0.42 });
  cartao(s, 8.2, 1.75, 4.5, 2.15);
  texto(s, `${abaixoDaMedia.length} de 10`, 8.5, 1.9, 3.9, 0.85, { tam: 44, negrito: true, cor: COR.cobalto });
  texto(s, `distritos com mais fila têm menos matrículas por criança que a média da cidade (${decimal(media, 0)})`,
    8.5, 2.75, 3.95, 1.05, { tam: 15, cor: COR.texto });
  cartao(s, 8.2, 4.1, 4.5, 2.2, { fundo: COR.ambarClaro, borda: COR.ambar, semSombra: true });
  texto(s, nome(menorOferta.distrito), 8.5, 4.25, 3.9, 0.5, { tam: 22, negrito: true, cor: COR.ambarTexto });
  texto(s, `${menorOferta.fila} crianças na fila e ${decimal(menorOferta.matriculas_por_100_criancas, 0)} matrículas por 100 crianças: o caso mais forte entre os dez distritos`,
    8.5, 4.8, 3.95, 1.4, { tam: 15, cor: COR.texto });
  fonte(s, "Fila de creche: junho de 2024. Matrículas de 0 a 4 anos e população: 31/07/2022, data do Censo. Fontes: SME-SP e IBGE; cálculo do grupo.");
}

// ================================================================== BLOCO 4 · LUÍS · O QUE A PREFEITURA GANHA

// 12. Perguntas 3 e 4
{
  const lista = [...turmasDre2024].sort((a, b) => a.alunos_por_turma - b.alunos_por_turma);
  const s = novoSlide(4, 70,
    `Mais duas perguntas que o gestor faz antes de abrir vaga. Quantas crianças há em cada turma de creche? A média é de ${decimal(turmaMun(2024))} crianças por turma em 2024, perto disso em todas as Diretorias, e era ${decimal(turmaMun(2019))} em 2019. ` +
    "As bases públicas não informam a capacidade das turmas; por isso o Radar mostra a ocupação, e não se a turma está cheia. " +
    `Quem oferece a vaga? Em 2024, ${pct(conveniada)} das matrículas de creche estavam na rede conveniada, todas em jornada integral. ` +
    "Com esses dados, a equipe tem mais elementos para escolher entre abrir uma unidade direta e ampliar um convênio.",
    { titulo: "Perguntas 3 e 4: crianças por turma e quem oferece a vaga", etiqueta: "O QUE A PREFEITURA GANHA" });
  texto(s, "Crianças por turma de creche, 2024", 0.6, 1.65, 6.5, 0.35, { tam: 15, negrito: true, cor: COR.tinta });
  barras(s, lista.map((t) => nome(t.dre)), lista.map((t) => t.alunos_por_turma), 0.45, 2.0, 6.6, 4.5,
    { horizontal: true, formato: "0.0", tamEixo: 11, tamRotulo: 11, espaco: 30, min: 0 });
  texto(s, "Quem oferece a vaga de creche, 2024", 7.5, 1.65, 5.2, 0.35, { tam: 15, negrito: true, cor: COR.tinta });
  rosca(s, ["Rede conveniada", "Rede direta"], [conveniada, 1 - conveniada], [COR.cobalto, COR.ambar], 7.4, 2.0, 5.3, 3.5);
  texto(s, `${pct(conveniada)} das matrículas de creche estão na rede conveniada, todas em jornada integral`,
    7.5, 5.55, 5.2, 0.85, { tam: 15, cor: COR.texto });
  fonte(s, "Turmas em funcionamento e matrículas ativas em 30 de junho; rede e jornada das matrículas de creche. Fonte: SME-SP; cálculo do grupo.");
}

// 13. Pergunta 5
{
  const s = novoSlide(4, 40,
    "A última pergunta é das que evitam erro caro: onde a fila de creche é maior, os alunos abandonam mais a escola? " +
    `Nas 13 Diretorias, a relação inverte o sinal de um ano para outro, de ${decimal(corrMin, 2)} a ${decimal(corrMax, 2)}. ` +
    "Ou seja, não há uma relação estável. O Radar ajuda a evitar que uma política seja desenhada em cima de uma suposição.",
    { titulo: "Pergunta 5: fila de creche e abandono escolar andam juntos?", etiqueta: "O QUE A PREFEITURA GANHA" });
  barras(s, corr.map((c) => String(c.ano)), corr.map((c) => c.correlacao), 0.45, 1.65, 7.9, 4.85,
    { formato: "0.00", corNegativa: COR.ambar, eixoEmbaixo: true, min: -0.6, max: 0.8, tamEixo: 13 });
  cartao(s, 8.75, 1.85, 3.95, 3.9);
  texto(s, "Não de forma estável", 9.05, 2.05, 3.4, 1.0, { tam: 28, negrito: true, cor: COR.cobalto });
  texto(s, `A relação entre a fila de creche e o abandono no fundamental inverte o sinal de um ano para outro (de ${decimal(corrMin, 2)} a ${decimal(corrMax, 2)}).`,
    9.05, 3.1, 3.4, 1.5, { tam: 15, cor: COR.texto });
  texto(s, "O Radar ajuda a evitar política baseada em suposição.", 9.05, 4.7, 3.4, 0.9,
    { tam: 15, negrito: true, cor: COR.tinta });
  fonte(s, "Correlação, nas 13 Diretorias, entre a fila de creche por mil matrículas e a taxa de abandono no fundamental. Fonte: SME-SP; cálculo do grupo.");
}

// 14. O que a prefeitura ganha e a proposta
{
  const s = novoSlide(4, 65,
    "Resumindo o que a prefeitura ganha: respostas em segundos, porque as oito consultas prontas levam 0,42 segundo, somadas; números conferidos, com 14 checagens a cada atualização; " +
    "nenhum custo de licença, porque as ferramentas são abertas e gratuitas, e o custo é o da equipe que opera o Radar; e um único comando que atualiza tudo em cerca de dez minutos. " +
    "O modelo também pode ser adaptado a outras cidades que publiquem fila e matrícula, com ajuste na leitura dos arquivos. " +
    "Nossa proposta é começar pequeno: um piloto de três meses com a Diretoria Regional do Ipiranga, com as respostas atualizadas a cada nova planilha da fila.",
    { escuro: true, titulo: "O que a prefeitura ganha com o Radar", etiqueta: "O QUE A PREFEITURA GANHA" });
  const ganhos = [
    ["0,42 s", "para as oito consultas prontas, somadas"],
    ["14", "checagens de qualidade a cada atualização"],
    ["R$ 0", "de licença: ferramentas abertas e gratuitas, em um computador comum"],
    ["10 min", "para atualizar tudo com um único comando, do download às respostas"],
  ];
  ganhos.forEach(([n, l], i) => {
    const x = 0.6 + i * 3.075;
    cartao(s, x, 1.75, 2.85, 2.55, { fundo: "24365C", borda: "24365C", semSombra: true });
    destaque(s, n, l, x + 0.25, 1.95, 2.4, { escuro: true, tamNumero: 36, tamLegenda: 14, hLegenda: 1.2 });
  });
  cartao(s, 0.6, 4.6, 12.1, 1.75, { fundo: COR.ambar, borda: COR.ambar, semSombra: true });
  texto(s, "NOSSA PROPOSTA", 0.95, 4.75, 6, 0.35, { tam: 13, negrito: true, espacamento: 1, cor: COR.tinta });
  texto(s, `Um piloto de três meses com a Diretoria Regional do ${nome(D.dre_com_maior_fila)}, com as respostas atualizadas a cada nova planilha da fila.`,
    0.95, 5.1, 11.4, 1.1, { tam: 20, negrito: true, cor: COR.tinta, valign: "middle" });
}

// 15. Fechamento
{
  const s = novoSlide(4, 50,
    `Voltamos ao começo: ${milhar(fila2024.fila)} crianças esperavam vaga de creche em junho de 2024, e quase sete em cada dez esperavam um lugar específico. ` +
    "O Radar da Vaga ajuda a decidir onde abrir a próxima vaga, com os dados que a prefeitura já publica. Obrigado. Estamos à disposição para as perguntas.",
    { escuro: true });
  texto(s, "ONDE ABRIR A PRÓXIMA VAGA?", 0.6, 1.2, 12, 0.4, { tam: 16, negrito: true, espacamento: 1, cor: COR.ambar });
  texto(s, `${milhar(fila2024.fila)} crianças esperavam vaga de creche em junho de 2024.`, 0.6, 1.8, 11.8, 1.5,
    { tam: 40, negrito: true, cor: COR.branco });
  texto(s, "O Radar da Vaga ajuda a decidir onde abrir a próxima, com os dados que a prefeitura já publica.", 0.6, 3.35, 11.5, 1.0,
    { tam: 24, cor: COR.claroNoEscuro });
  texto(s, "Obrigado. Perguntas?", 0.6, 4.7, 8, 0.7, { tam: 30, negrito: true, cor: COR.ambar });
  texto(s, "Kevenn Laranjeira de Oliveira · Thiago Rodrigues Gouveia da Silva · Daniel Afonso Borges dos Santos · Luís Antônio Arruda Soares",
    0.6, 6.05, 12.1, 0.4, { tam: 13, cor: COR.claroNoEscuro });
}

// ------------------------------------------------------------------ conferência e gravação
for (const [bloco, seg] of Object.entries(minutosDoBloco)) {
  if (seg !== 225) throw new Error(`bloco ${bloco} soma ${seg} s, e não 225 s (3 min 45 s)`);
}
const saida = path.join(AQUI, "apresentacao-projeto2.pptx");
pres.writeFile({ fileName: saida }).then(() => console.log(`gravado ${path.relative(process.cwd(), saida)}`));
