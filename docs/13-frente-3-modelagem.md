# Frente 3: modelagem e correções do Projeto 1

O registro da frente 3 do Projeto 2 (Daniel): as quatro respostas ao retorno da professora, a tabela de medidas (D2), a decisão sobre cada atributo em revisão e sobre o Ano Letivo (D3), a lista fechada de hierarquias (D4) e a especificação das mudanças para quem mexe no banco (D5).

As decisões com número (D24 em diante) ficam em [06 Decisões](06-decisoes.md); aqui está o trabalho que levou a elas.

## As quatro respostas

| Comentário da professora | Resposta |
|---|---|
| 1. Matrículas e turmas ativas em junho estão como aditivas, mas não dá para somá-las entre anos | As duas viraram **semiaditivas**: são um retrato de 30 de junho. Somam entre escolas, distritos, séries e turnos; no tempo, valem num ano de cada vez |
| 2. Completar as hierarquias com mais atributos (região e país em Território; semestre na dimensão temporal) e fazer o mesmo nas outras dimensões | Território e Setor Censitário sobem até **região** e **país**; Turno ganha **período do dia**; Idade e Faixa Etária ganham **faixa agregada**; Data ganha **bimestre**, que só existia em Tempo. Semestre já existia em Data e em Tempo |
| 3. Analisar Ano Letivo: todo atributo de uma dimensão deve descrever a dimensão | Varredura das catorze dimensões na tabela da D3. Sete atributos foram avaliados: dois saíram, um foi para metadados e quatro ficaram com justificativa. Ano Letivo continua dimensão própria (D27) |
| 4. Falta uma visão global da constelação, com as dimensões completas | A constelação foi redesenhada com as cinco tabelas de fatos e as catorze dimensões, cada uma com nome, chave primária e atributos ([esquemas/constelacao.tex](relatorio/esquemas/constelacao.tex)) |

## D2. Medidas: aditividade e função de agregação

A regra: **estoque numa data** (uma foto) não soma no tempo; **contagem de eventos** soma. O que muda entre as dimensões é só o tempo — nas outras dimensões tudo o que é contagem soma.

| Fato | Medida | Antes | Agora | Função de agregação por dimensão |
|---|---|---|---|---|
| Matrícula | `qtd_matricula` (campo artificial = 1) | aditiva | aditiva | SOMA em Ano Letivo, Data (início e fim), Escola, Território, Série, Turno, Idade, Perfil, Deficiência e Situação |
| Matrícula | `qtd_dias_matricula` | aditiva | aditiva | SOMA nas mesmas dimensões; a média sai da divisão por `qtd_matricula`, nunca de média de médias |
| Fila | as sete contagens | semiaditivas | semiaditivas | SOMA em Território e Etapa; em Tempo, o valor de um único mês (último, ou MÉDIA) |
| Desfecho | as dez contagens | aditivas | aditivas | SOMA em Ano Letivo, Escola, Território e Série: cada matrícula tem um desfecho por ano, então não há dupla contagem |
| Desfecho | taxas de aprovação, reprovação e abandono | não aditivas | não aditivas | não se agregam: em cada nível são recalculadas como contagem ÷ (aprovados + reprovados + abandonos) daquele nível |
| Ocupação de Turma | `qtd_turmas`, `qtd_matriculas` | aditivas | aditivas (conferido) | SOMA em todas as cinco dimensões, Ano Letivo incluído: contam turmas abertas e vínculos registrados no ano inteiro, e cada par turma-ano é uma linha só |
| Ocupação de Turma | `qtd_matriculas_ativas_junho`, `qtd_turmas_ativas_junho` | aditivas | **semiaditivas** | SOMA em Escola, Território, Série e Turno; em Ano Letivo, o valor de um único ano (último, ou MÉDIA) |
| Ocupação de Turma | `alunos_por_turma_junho` | não aditiva | não aditiva | SOMA das matrículas ativas ÷ SOMA das turmas ativas, recalculada em cada nível |
| População | `qtd_pessoas` | semiaditiva | semiaditiva | SOMA em Setor Censitário, Território e Faixa Etária; em Tempo, o valor de um único Censo |

Por que as duas medidas de junho não somam entre anos: um aluno matriculado em 30/06/2019 e em 30/06/2020 aparece nas duas linhas. Somar os dois anos conta a mesma criança duas vezes, e a leitura "havia 1,8 milhão de alunos ativos em junho entre 2019 e 2020" não existe. As contagens do ano inteiro não têm esse problema porque contam o vínculo, que é um evento com começo e fim dentro de um ano letivo.

## D3. Atributos de cada dimensão

A pergunta, atributo por atributo: *ele descreve a dimensão?* Os atributos que não apareceram na varredura descrevem a própria dimensão. Os de versão e vigência de `dim_escola` (versão, ano de início, ano de fim, versão atual) são o controle da mudança lenta tipo 2, não descrição.

| Dimensão | Atributo | Decisão | Justificativa | Aplicada |
|---|---|---|---|---|
| Ano Letivo | `qualidade_codigo_escola` | **sai** para metadados | descreve o par escola × ano, que é muitos-para-muitos; não descreve o ano | não (T5) |
| Ano Letivo | `observacao` | **sai** para metadados | descreve o arquivo publicado daquele ano, não o ano letivo | não (T5) |
| Tempo | `fila_publicada` | **sai** | descreve a publicação da fila; a ausência de planilha já é ausência de linhas no fato | não (T5) |
| Tempo | `observacao` | **sai** para metadados | nota técnica da planilha do mês: pertence à fonte, não ao mês | não (T5) |
| Território | `participacao_dre` | **sai** para `meta_dre_distrito` | é uma fração medida na carga (uma medida), não um atributo descritivo do distrito | **sim** |
| Turno | `origem_turno` | **fica** | é parte da chave natural da dimensão (`UNIQUE (turno, origem_turno)`): tirar muda o grão, porque o mesmo turno deduzido do código de 2021 e o publicado viram a mesma linha | **sim** |
| Perfil do Aluno | `idade_estimada` | **fica** | a bugiganga agrupa indicadores de baixa cardinalidade do próprio aluno, e este diz que a idade daquele aluno veio só do ano de nascimento | **sim** |
| Escola | `codigo_sintetico` | **fica** | distingue a escola que nunca teve código confiável publicado da que tem: é uma propriedade da unidade, e sem ele não dá para ler `cod_escola` | **sim** |
| Faixa Etária | `variavel_ibge` | **fica** | identifica de qual variável publicada (V01031 a V01041) a faixa vem; é a única rastreabilidade das onze linhas do catálogo | **sim** |

As quatro saídas pendentes (Ano Letivo e Tempo) estão na D5 e dependem da T5, porque mexem na carga, nas verificações Q07, Q08 e Q10 e nas consultas C1, C5 e C7. No relatório e em [03 Modelo dimensional](03-modelo-dimensional.md) elas aparecem marcadas **em revisão**.

### Ano Letivo: dimensão própria ou papel de uma dimensão de tempo

Duas opções:

- **(a) virar um papel de `dim_tempo`** no nível ano, usada como ano letivo pelos fatos do microdado;
- **(b) continuar dimensão própria**, só com os atributos que descrevem o ano.

Escolhida a **(b)** (D27). A (a) muda a chave de três fatos (Matrícula, Desfecho e Ocupação de Turma) e as junções das consultas C2 a C8, e não resolve nada que a (b) não resolva: o problema que a professora apontou é o atributo que não descreve a dimensão, e isso a (b) corrige tirando os dois. Além disso, `dim_tempo` tem grão de mês; usá-la no nível ano misturaria grãos na mesma tabela ou obrigaria a um membro artificial por ano. Ano Letivo continua sendo o **rollup encolhido** de Data e Tempo, conformado pelo atributo `ano` — que é exatamente o papel que a opção (a) queria dar a ela, só que com o grão correto.

Depois de tirar os dois atributos, `dim_ano_letivo` fica com chave e ano. Uma dimensão de dois atributos é pequena, mas é a mesma situação de `dim_etapa` e `dim_faixa_etaria`: rollup encolhido existe para dar um grão conformado, não para ter muitos atributos.

## D4. Hierarquias (lista fechada)

Cada `A ≤ B` vale como dependência funcional: todo membro de A pertence a um único membro de B. A verificação **Q13** confere as 30 relações a cada carga.

| Dimensão | Hierarquias | Mudou? |
|---|---|---|
| Data | `dia ≤ mês ≤ trimestre ≤ semestre ≤ ano` e `mês ≤ bimestre ≤ ano` | sim: bimestre |
| Tempo | `mês ≤ trimestre ≤ semestre ≤ ano` e `mês ≤ bimestre ≤ ano` | não |
| Ano Letivo | sem hierarquia: um só nível (ano), topo de Data e Tempo | não |
| Território | `distrito ≤ DRE ≤ município ≤ UF ≤ região ≤ país` | sim: região, país |
| Setor Censitário | `setor censitário ≤ distrito ≤ DRE ≤ município ≤ UF ≤ região ≤ país` | sim: região, país |
| Escola | `escola ≤ tipo de unidade ≤ rede` | não |
| Série | `série ≤ etapa ≤ nível` e `série ≤ ciclo` | não |
| Etapa | `etapa ≤ nível` | não |
| Turno | `turno ≤ jornada ≤ período do dia` | sim: período do dia |
| Idade | `idade ≤ faixa escolar`, `idade ≤ grupo etário` e `idade ≤ faixa IBGE ≤ faixa agregada` | sim: faixa agregada |
| Faixa Etária | topo de `idade ≤ faixa IBGE ≤ faixa agregada`, declarada em Idade | sim: faixa agregada |
| Perfil do Aluno, Deficiência, Situação | sem hierarquia (bugigangas) | não |

Propostas estudadas e **não** adotadas:

- **Subprefeitura em Território** (`distrito ≤ subprefeitura`): depende de o Thiago achar a fonte (T3). Fica fora até existir o dado.
- **Subdistrito do IBGE em Setor Censitário**: em São Paulo é sempre `00`, 96 subdistritos para 96 distritos. Não acrescenta nível.
- **Hierarquia geográfica dentro de `dim_escola`**: quatro distritos (Lajeado, Vila Andrade, Cidade Líder e Vila Maria) têm escolas em duas DREs, então `distrito ≤ DRE` **não** vale dentro da dimensão Escola. `escola ≤ distrito` e `escola ≤ DRE` valem separadas, e quem sobe de distrito para DRE usa a dimensão Território, onde a DRE é a predominante do distrito.
- **Grupo etário como nível acima da faixa do IBGE**: não serve. As faixas de 10 a 14 e de 15 a 19 atravessam os cortes de criança (até 11), adolescente (12 a 17) e adulto (18 a 59). Por isso a faixa agregada usa 0 a 14, 15 a 29, 30 a 59 e 60 ou mais, que caem nas fronteiras das faixas quinquenais.

## D5. Especificação das mudanças no banco

Uma linha por mudança. As linhas marcadas **aplicada** já estão no DDL, na carga e nos testes desta branch; as marcadas **pendente** são para a T5 e dependem da decisão sobre os atributos de Ano Letivo e Tempo estar fechada com o grupo.

| Tabela | Coluna | Ação | De onde vem o valor | Observação | Situação |
|---|---|---|---|---|---|
| `dim_territorio` | `regiao` | criar | constante `SUDESTE` | hierarquia sobe até região | aplicada |
| `dim_territorio` | `pais` | criar | constante `BRASIL` | topo da hierarquia | aplicada |
| `dim_territorio` | `participacao_dre` | remover | — | vai para `meta_dre_distrito` | aplicada |
| `dim_setor_censitario` | `regiao`, `pais` | criar | constantes, as mesmas de `dim_territorio` | conformidade do território | aplicada |
| `dim_turno` | `periodo_dia` | criar | derivado da jornada (`normalizacao.periodo_dia`) | DIURNO, NOTURNO ou NAO INFORMADO | aplicada |
| `dim_idade` | `faixa_agregada` | criar | derivado da idade (`idade.faixa_agregada`) | 0 a 14, 15 a 29, 30 a 59, 60 ou mais | aplicada |
| `dim_faixa_etaria` | `faixa_agregada` | criar | mesmo rótulo de `dim_idade` | conformidade | aplicada |
| `dim_data` | `bimestre` | criar | derivado da data (`datas.calendario`) | o mesmo bimestre de `dim_tempo` | aplicada |
| `dw.meta_dre_distrito` | tabela nova | criar | distrito, DRE predominante e fração, calculados na carga | metadados fora das estrelas; nenhum fato aponta para ela | aplicada |
| `fato_turma` | `qtd_matriculas_ativas_junho` | reclassificar | não muda | comentário do DDL e relatório: semiaditiva | aplicada |
| `fato_turma` | `qtd_turmas_ativas_junho` | reclassificar | não muda | idem | aplicada |
| `dim_ano_letivo` | `qualidade_codigo_escola` | remover | — | vai para metadados escola × ano; muda a carga do fato Matrícula e Q08 e Q10 | pendente (T5) |
| `dim_ano_letivo` | `observacao` | remover | — | vai para metadados do ano publicado | pendente (T5) |
| `dim_tempo` | `fila_publicada` | remover | — | a ausência de planilha é ausência de linhas no fato; muda Q07 e as consultas C1, C5 e C7 | pendente (T5, com o Luís) |
| `dim_tempo` | `observacao` | remover | — | vai para metadados da publicação da fila | pendente (T5) |

Quem mexer nas pendentes precisa, no mesmo passo: ajustar `carregar.py`, as verificações Q07, Q08 e Q10, as consultas C1, C5 e C7, as caixas dos esquemas (`estrela-fila`, `estrela-populacao`, `estrela-matricula`, `estrela-desfecho`, `estrela-turma` e `constelacao`), o relatório e este documento. O teste `tests/test_modelo.py` cobra que desenho, DDL, relatório e documentação contem a mesma história, então ele mostra o que ficou para trás.

## O que conferir depois da T5

1. `dw-sme verificar` com os dados reais: Q13 passa a conferir 30 relações (eram 23) e Q14 continua OK.
2. `dim_territorio` tem 97 linhas com `regiao = 'SUDESTE'` e `pais = 'BRASIL'`, e `meta_dre_distrito` tem uma linha por distrito.
3. Nenhuma consulta soma `qtd_matriculas_ativas_junho` ou `qtd_turmas_ativas_junho` entre anos (revisão do pull request do Luís, C3).
