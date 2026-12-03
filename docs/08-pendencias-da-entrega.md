# Pendências da entrega do Projeto 1

Nossa lista do que já está pronto e do que ainda falta antes de entregar. O enunciado pede dois materiais: o documento em PDF e a apresentação.

## Situação dos itens do enunciado

| Item do enunciado | Onde está | Situação |
|---|---|---|
| Tema geral | relatório, seção 1.1 | pronto |
| Pelo menos 3 assuntos de interesse | relatório, seção 1.2 (os cinco da nossa planilha, com a motivação de cada um) | pronto |
| Pelo menos 2 esquemas estrela | relatório, seções 2.1 a 2.5 (cinco estrelas) | pronto |
| Pelo menos 1 constelação de fatos, com desenho e processo de projeto | relatório, seção 2.6, e matriz de barramento | pronto |
| Pelo menos 2 fontes de dados | relatório, seção 1.3 (três fontes: duas da SME e o Censo 2022 do IBGE) | pronto |
| Pelo menos 5 consultas: 2 roll-up ou drill-down, 1 slice and dice, 1 pivot, 1 drill-across | relatório, seção 3 (oito consultas: 3, 1, 1 e 3) | pronto |
| Capa com instituição, curso, disciplina, professora, trabalho, integrantes com Nº USP e data | relatório, capa | pronto (cursos: Ciência de Dados, Ciência da Computação e Mestrado em Ciência da Computação; data de entrega 29 de outubro de 2026) |
| Índice | relatório | pronto |
| Grão, dimensões, fatos, atributos e relações, aditividade, fatos derivados | relatório, seções 1.4 a 1.6 | pronto |
| Povoamento de cada atributo e de cada fato, com integração | relatório, seções 1.5 a 1.7 (coluna "Povoamento" em cada dimensão) | pronto |
| Hierarquias com o operador de ordenação parcial e função de agregação de cada fato | relatório, seção 2 | pronto |
| Chave artificial, bugiganga, dimensão degenerada, campo artificial de fatos sem fato | relatório, seções 2.6 e 1.5 | pronto |
| Apresentação com motivação do tema e dos assuntos, fontes, estrelas, constelação, consultas e decisões; todos apresentam, com tempo homogêneo | [apresentacao/apresentacao-projeto1.pptx](apresentacao/apresentacao-projeto1.pptx), 28 slides em quatro blocos, 7 minutos para o bloco 1 e 5 para cada um dos outros; a mesma apresentação em [HTML](apresentacao/apresentacao-projeto1.html), para o navegador, e em [PDF](apresentacao/apresentacao-projeto1.pdf), para ver no GitHub | pronta; falta ensaiar |

Os números do relatório, da documentação e dos slides vêm da carga com os dados reais: SME de 2015 a 2024 e Censo 2022, com as oito consultas medidas.

## O que ainda falta a gente fazer

1. **Conferir a notação dos esquemas com a das aulas.** A verificação completa da modelagem está em [09 Verificação da modelagem](09-verificacao-da-modelagem.md). Os desenhos seguem a notação do artigo da disciplina (caixa com o nome da tabela, PK e FK, fato no centro com borda grossa) e as hierarquias usam `≤`. O enunciado diz que a notação tem de ser a mesma da sala de aula. Se a das aulas for diferente, os desenhos estão em `docs/relatorio/esquemas/*.tex` e o estilo comum em `estilo.tex`.

2. **Ensaiar a apresentação.** As apresentações serão no dia 29 de outubro, e a professora pediu 20 minutos por grupo. O slide 11 fecha o bloco 1 com os passos da proposta, que são o roteiro, e as notas de cada slide dizem quem apresenta, o tempo previsto e o que falar:

   | Bloco | Integrante | Slides | Conteúdo | Tempo |
   |---|---|---|---|---|
   | 1 | Kevenn Laranjeira de Oliveira | 1 a 11 | abertura com uma pergunta, a queda da fila de 2015 a 2024, e se fosse o seu filho?, o problema (onde abrir vaga), os dados que se repetem e não conversam, a nossa solução, consultas mais confiáveis e mais rápidas, o ciclo do dado à vaga, por que São Paulo, os cinco assuntos e os passos da proposta | 7 min |
   | 2 | Thiago Rodrigues Gouveia da Silva | 12 a 16 | passo 1, os dados: fontes, integração, problemas nos dados, grão e aditividade, estrela Matrícula | 5 min |
   | 3 | Daniel Afonso Borges dos Santos | 17 a 21 | passo 2, o modelo: estrelas Fila, Desfecho, Ocupação de Turma e População, constelação | 5 min |
   | 4 | Luís Antônio Arruda Soares | 22 a 28 | passo 3, as respostas: consultas, resultados com os dados reais, decisões, um exemplo (Grajaú e Tremembé), a volta à pergunta do começo e o encerramento | 5 min |

   O enunciado pede que todos apresentem, com tempo homogêneo. Os blocos 2, 3 e 4 têm 5 minutos; o bloco 1 ficou com 7 minutos, por decisão nossa, porque abre a apresentação e vende a proposta, e o total passa a 22 minutos. Se a professora segurar os 20 minutos, o Kevenn encurta os slides 5 e 7. Um teste confere o tempo de cada bloco nas notas. As perguntas vêm durante a apresentação. A mensagem de cada slide, as perguntas prováveis e o checklist do dia estão em [12 Ensaio da apresentação](12-ensaio-da-apresentacao.md).

3. **Entregar** o PDF [relatorio/relatorio-projeto1.pdf](relatorio/relatorio-projeto1.pdf) e a apresentação no local definido no critério de avaliação da disciplina.

## Projeto 2

O Projeto 2 pede o pitch para gestores municipais (15 minutos de apresentação e 25 de perguntas), o relatório com até 7 páginas sem capa e índice, com as figuras no apêndice, e o documento do Projeto 1 corrigido, entregue junto. A entrega é na quinta-feira, 3 de dezembro de 2026, e a apresentação, na sexta-feira, 4 de dezembro. O retorno da apresentação de 29 de outubro e a resposta a cada ponto estão em [13 Modelagem e correções](13-correcoes.md).

| Item | Onde está | Situação |
|---|---|---|
| Correções da modelagem: os quatro comentários do e-mail e as cinco anotações dos slides | banco, DDL, verificações e consultas; decisões D24 a D29 em [06 Decisões](06-decisoes.md) | prontas e conferidas na carga real de 2 de dezembro |
| Seção 1 do relatório: motivação | [relatorio/relatorio-projeto2.tex](relatorio/relatorio-projeto2.tex) | pronta |
| Seção 2: novos esquemas e mudanças | [relatorio/secao-b-esquemas.tex](relatorio/secao-b-esquemas.tex), com as figuras no apêndice A | pronta |
| Seção 3: ETL | [relatorio/secao-c-etl.tex](relatorio/secao-c-etl.tex) | pronta |
| Seção 4: pipeline em C4 (contexto, contêineres e componentes) e tecnologias | [relatorio/relatorio-projeto2.tex](relatorio/relatorio-projeto2.tex) e [relatorio/secao-d-componentes.tex](relatorio/secao-d-componentes.tex), com as figuras no apêndice B | pronta |
| Seção 5: consultas, com a operação de cada uma | [relatorio/secao-e-consultas.tex](relatorio/secao-e-consultas.tex), com um gráfico por consulta no apêndice C | pronta |
| PDF do relatório do Projeto 2 | [relatorio/relatorio-projeto2.pdf](relatorio/relatorio-projeto2.pdf) | pronto, com a data de entrega na capa (3 de dezembro): corpo nas páginas 2 a 8 (7 páginas, sem capa e índice), 19 páginas com o apêndice |
| Projeto 1 corrigido | [relatorio/relatorio-projeto1.pdf](relatorio/relatorio-projeto1.pdf), gerado de [relatorio-projeto1.tex](relatorio/relatorio-projeto1.tex) | gerado em 2 de dezembro, com as correções (27 páginas) |
| Pitch | [apresentacao2/](apresentacao2/), 17 slides do CrecheMap em quatro blocos de 3 min 45 s, contados pela decisão da Renata, uma coordenadora hipotética da DRE Ipiranga, com a constelação de fatos explicada para leigos, a proposta de piloto em São Carlos e transições e animações de entrada | pronto; os números continuam valendo, porque as consultas deram o mesmo resultado na recarga |
| Banco de perguntas para os 25 minutos | fora do repositório, com o Kevenn | atualizado em 2 de dezembro |

As imagens de [modelagem/](modelagem/) e os slides do Projeto 1 (pptx, HTML e PDF) também foram gerados de novo em 2 de dezembro, com os esquemas corrigidos e o texto de Ocupação de Turma (medidas de junho semiaditivas) e de Território e Setor Censitário (até região e país). Se algum esquema mudar, a ordem para gerar tudo de novo é: `xelatex figuras.tex` e `pdftoppm -r 300` em `modelagem/`, `latexmk -xelatex modelagem.tex`, `node apresentacao/gerar.js`, `python apresentacao/embutir_figuras.py` e o PDF impresso do HTML com `?imprimir`. Os testes de coerência exigem que o pptx e o HTML usem as mesmas imagens de `modelagem/`.

## O que ainda falta a gente fazer no Projeto 2

1. **Entregar** na quinta-feira, 3 de dezembro, no local definido pela disciplina, e deixar o comprovante no grupo.
2. **Ensaiar o pitch** antes da apresentação de sexta-feira, 4 de dezembro, com cronômetro e 10 minutos de perguntas sorteadas do banco.

## Regenerar a apresentação

Os slides são gerados por [apresentacao/gerar.js](apresentacao/gerar.js), com as figuras de [modelagem/](modelagem/) (as mesmas do relatório, convertidas de `modelagem/figuras.tex`). Para mudar texto ou números:

```bash
npm install pptxgenjs
```

```bash
node docs/apresentacao/gerar.js
```

Se o pptxgenjs estiver instalado em outra pasta, a variável `PPTXGENJS` aponta para ela. O slide de roteiro é montado no fim do script a partir do bloco de cada slide, então mudar um slide de bloco atualiza o roteiro sozinho. O roteiro não mostra tempo; o tempo previsto de cada slide fica só nas notas. O arquivo `.pptx` também pode ser editado direto no PowerPoint ou no Google Slides.

O visual também sai do script. As cores ficam no objeto `COR`, no começo do `gerar.js`, e entram no tema do arquivo; no PowerPoint elas aparecem na paleta de cores do tema. Cada slide traz a etiqueta do bloco e de quem apresenta acima do título, e o rodapé mostra o número da página ("7 / 21"). Todos os slides entram com transição de esmaecimento. Os cartões e números de destaque aparecem em sequência, sem clique, a cada 0,25 s. Para um elemento novo entrar animado, dê a ele a ordem de entrada com `ordem` (ou `anim(n)`), como fazem os cartões existentes.

A versão em [HTML](apresentacao/apresentacao-projeto1.html) não sai do `gerar.js`: o texto de cada slide se edita no próprio arquivo. A seção [Versão em HTML](11-guia-do-grupo.md#versão-em-html) do guia do grupo explica as teclas, como gerar o PDF e como atualizar as figuras guardadas dentro dele.
