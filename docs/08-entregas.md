# Entregas

A disciplina tem dois trabalhos práticos. Este documento diz onde está, no repositório, cada item que o enunciado de cada um pede, como as apresentações foram divididas entre os integrantes e como gerar os materiais de novo.

## Projeto 1

O enunciado pede o documento em PDF e a apresentação, entregues em 29 de outubro de 2026. Os números do relatório, da documentação e dos slides vêm da carga com os dados reais: SME de 2015 a 2024 e Censo 2022, com as oito consultas medidas.

| Item do enunciado | Onde está |
|---|---|
| Tema geral | relatório, seção 1.1 |
| Pelo menos 3 assuntos de interesse | relatório, seção 1.2 (cinco assuntos, com a motivação de cada um) |
| Pelo menos 2 esquemas estrela | relatório, seções 2.1 a 2.5 (cinco estrelas) |
| Pelo menos 1 constelação de fatos, com desenho e processo de projeto | relatório, seção 2.6, e matriz de barramento |
| Pelo menos 2 fontes de dados | relatório, seção 1.3 (três fontes: duas da SME e o Censo 2022 do IBGE) |
| Pelo menos 5 consultas: 2 roll-up ou drill-down, 1 slice and dice, 1 pivot, 1 drill-across | relatório, seção 3 (oito consultas: 3, 1, 1 e 3) |
| Capa com instituição, curso, disciplina, professora, trabalho, integrantes com Nº USP e data | relatório, capa (cursos: Ciência de Dados, Ciência da Computação e Mestrado em Ciência da Computação) |
| Índice | relatório |
| Grão, dimensões, fatos, atributos e relações, aditividade, fatos derivados | relatório, seções 1.4 a 1.6 |
| Povoamento de cada atributo e de cada fato, com integração | relatório, seções 1.5 a 1.7 (coluna "Povoamento" em cada dimensão) |
| Hierarquias com o operador de ordenação parcial e função de agregação de cada fato | relatório, seção 2 |
| Chave artificial, bugiganga, dimensão degenerada, campo artificial de fatos sem fato | relatório, seções 2.6 e 1.5 |
| Apresentação com motivação do tema e dos assuntos, fontes, estrelas, constelação, consultas e decisões; todos apresentam, com tempo homogêneo | [apresentacao/apresentacao-projeto1.pptx](apresentacao/apresentacao-projeto1.pptx), 28 slides em quatro blocos; a mesma apresentação em [HTML](apresentacao/apresentacao-projeto1.html), para o navegador, e em [PDF](apresentacao/apresentacao-projeto1.pdf), para ver no GitHub |

O relatório é [relatorio/relatorio-projeto1.pdf](relatorio/relatorio-projeto1.pdf). Os desenhos seguem a notação do artigo da disciplina: caixa com o nome da tabela, PK e FK marcadas, fato no centro com borda mais grossa, e hierarquias com `≤`. A conferência completa da modelagem está em [09 Verificação da modelagem](09-verificacao-da-modelagem.md).

### Divisão da apresentação

O slide 11 fecha o bloco 1 com os passos da proposta, que servem de roteiro. As notas de cada slide dizem quem apresenta, o tempo previsto e o que falar.

| Bloco | Integrante | Slides | Conteúdo | Tempo |
|---|---|---|---|---|
| 1 | Kevenn Laranjeira de Oliveira | 1 a 11 | abertura com uma pergunta, a queda da fila de 2015 a 2024, e se fosse o seu filho?, o problema (onde abrir vaga), os dados que se repetem e não conversam, a solução, consultas mais confiáveis e mais rápidas, o ciclo do dado à vaga, por que São Paulo, os cinco assuntos e os passos da proposta | 7 min |
| 2 | Thiago Rodrigues Gouveia da Silva | 12 a 16 | passo 1, os dados: fontes, integração, problemas nos dados, grão e aditividade, estrela Matrícula | 5 min |
| 3 | Daniel Afonso Borges dos Santos | 17 a 21 | passo 2, o modelo: estrelas Fila, Desfecho, Ocupação de Turma e População, constelação | 5 min |
| 4 | Luís Antônio Arruda Soares | 22 a 28 | passo 3, as respostas: consultas, resultados com os dados reais, decisões, um exemplo (Grajaú e Tremembé), a volta à pergunta do começo e o encerramento | 5 min |

O enunciado pede que todos apresentem, com tempo homogêneo. Os blocos 2, 3 e 4 têm 5 minutos, e o bloco 1 tem 7 minutos, porque abre a apresentação e apresenta a proposta; o total é de 22 minutos. Um teste confere o tempo de cada bloco nas notas.

## Projeto 2

O Projeto 2 pede três materiais: o pitch para gestores municipais, com 15 minutos de apresentação e 25 de perguntas; o relatório, com até 7 páginas sem capa e índice e com as figuras no apêndice; e o documento do Projeto 1 corrigido. A entrega foi em 3 de dezembro de 2026, e a apresentação, em 4 de dezembro. O retorno da apresentação do Projeto 1 e a resposta a cada ponto estão em [13 Modelagem e correções](13-correcoes.md).

| Item | Onde está |
|---|---|
| Correções da modelagem: os quatro comentários do e-mail e as cinco anotações dos slides | banco, DDL, verificações e consultas, conferidos na carga real de 2 de dezembro; decisões D24 a D29 em [06 Decisões](06-decisoes.md) |
| Seção 1 do relatório: motivação | [relatorio/relatorio-projeto2.tex](relatorio/relatorio-projeto2.tex) |
| Seção 2: novos esquemas e mudanças | [relatorio/secao-b-esquemas.tex](relatorio/secao-b-esquemas.tex), com as figuras no apêndice A |
| Seção 3: ETL | [relatorio/secao-c-etl.tex](relatorio/secao-c-etl.tex) |
| Seção 4: pipeline em C4 (contexto, contêineres e componentes) e tecnologias | [relatorio/relatorio-projeto2.tex](relatorio/relatorio-projeto2.tex) e [relatorio/secao-d-componentes.tex](relatorio/secao-d-componentes.tex), com as figuras no apêndice B |
| Seção 5: consultas, com a operação de cada uma | [relatorio/secao-e-consultas.tex](relatorio/secao-e-consultas.tex), com um gráfico por consulta no apêndice C |
| PDF do relatório | [relatorio/relatorio-projeto2.pdf](relatorio/relatorio-projeto2.pdf): corpo nas páginas 2 a 8 (7 páginas, sem capa e índice) e 19 páginas com o apêndice |
| Projeto 1 corrigido | [relatorio/relatorio-projeto1.pdf](relatorio/relatorio-projeto1.pdf), gerado de [relatorio-projeto1.tex](relatorio/relatorio-projeto1.tex), com 27 páginas |
| Pitch | [apresentacao2/apresentacao-projeto2.pptx](apresentacao2/apresentacao-projeto2.pptx) e o [PDF](apresentacao2/apresentacao-projeto2.pdf) |

As imagens de [modelagem/](modelagem/) e os slides do Projeto 1 (pptx, HTML e PDF) foram gerados de novo com os esquemas corrigidos: Ocupação de Turma com as medidas de junho semiaditivas, e Território e Setor Censitário com a hierarquia até região e país.

### O pitch

O pitch apresenta o CrecheMap, nome dado ao data warehouse na apresentação. São 17 slides em quatro blocos de 3 min 45 s, contados pela decisão da Renata, uma coordenadora de planejamento hipotética da DRE Ipiranga. Todos os números são reais e vêm de [apresentacao2/dados.json](apresentacao2/dados.json). O sistema foi testado com os dados abertos de São Paulo, e o pitch propõe um piloto com a Secretaria Municipal de Educação de São Carlos.

| Bloco | Integrante | Slides | Conteúdo |
|---|---|---|---|
| 1. O problema | Kevenn Laranjeira de Oliveira | 1 a 5 | capa, a Renata, a queda de 97% da fila, onde atacamos (a vaga no lugar certo) e as três bases que não conversam |
| 2. A solução | Thiago Rodrigues Gouveia da Silva | 6 a 9 | o CrecheMap e o data warehouse em linguagem simples, como funciona, a constelação de fatos explicada para leigos e por que confiar nos números |
| 3. A decisão da Renata | Daniel Afonso Borges dos Santos | 10 a 12 | a fila por DRE, os distritos do Ipiranga e a fila comparada com a população, que leva a São Lucas |
| 4. O que a prefeitura ganha | Luís Antônio Arruda Soares | 13 a 17 | crianças por turma e rede conveniada, a correlação com o abandono, os ganhos, a passagem de São Paulo para São Carlos com a proposta de piloto e o fechamento |

## Gerar os materiais de novo

### Apresentação do Projeto 1

Os slides são gerados por [apresentacao/gerar.js](apresentacao/gerar.js), com as figuras de [modelagem/](modelagem/), as mesmas do relatório, convertidas de `modelagem/figuras.tex`:

```bash
npm install pptxgenjs
```

```bash
node docs/apresentacao/gerar.js
```

Se o pptxgenjs estiver instalado em outra pasta, a variável `PPTXGENJS` aponta para ela. O slide de roteiro é montado no fim do script a partir do bloco de cada slide, então mudar um slide de bloco atualiza o roteiro. O roteiro não mostra tempo; o tempo previsto de cada slide fica só nas notas. O arquivo `.pptx` também pode ser editado direto no PowerPoint ou no Google Slides.

O visual também sai do script. As cores ficam no objeto `COR`, no começo do `gerar.js`, e entram no tema do arquivo; no PowerPoint elas aparecem na paleta de cores do tema. Cada slide traz a etiqueta do bloco e de quem apresenta acima do título, e o rodapé mostra o número da página. Todos os slides entram com transição de esmaecimento, e os cartões e números de destaque aparecem em sequência, sem clique, a cada 0,25 s. Um elemento novo entra animado quando recebe a ordem de entrada com `ordem` (ou `anim(n)`), como os cartões existentes.

A versão em [HTML](apresentacao/apresentacao-projeto1.html) não sai do `gerar.js`: o texto de cada slide se edita no próprio arquivo. A seção [Versão em HTML](11-como-colaborar.md#versão-em-html) de [11 Como colaborar](11-como-colaborar.md) explica as teclas, como gerar o PDF e como atualizar as figuras guardadas dentro dele.

### Pitch do Projeto 2

O pitch é gerado por [apresentacao2/gerar.js](apresentacao2/gerar.js), com os números de `dados.json`, que [apresentacao2/dados_pitch.py](apresentacao2/dados_pitch.py) grava a partir das consultas e do banco. O retrato da Renata é desenhado em [apresentacao2/renata.svg](apresentacao2/renata.svg) e convertido para PNG. O script injeta as transições e as animações de entrada depois de gravar o arquivo, e interrompe a geração se algum bloco não somar 3 min 45 s.

```bash
node docs/apresentacao2/gerar.js
```

### Figuras dos esquemas

Se algum esquema mudar, a ordem para gerar tudo de novo é:

1. `xelatex figuras.tex` e `pdftoppm -r 300` em `modelagem/`;
2. `latexmk -xelatex modelagem.tex`;
3. `node apresentacao/gerar.js`;
4. `python apresentacao/embutir_figuras.py`;
5. o PDF impresso do HTML com `?imprimir`.

Os testes de coerência exigem que o pptx e o HTML usem as mesmas imagens de `modelagem/`.
