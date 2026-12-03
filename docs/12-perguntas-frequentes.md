# Perguntas frequentes

O trabalho em um minuto, os números que mais aparecem e as respostas às perguntas mais comuns sobre o modelo e os resultados. As decisões completas, com a alternativa descartada, estão em [06 Decisões](06-decisoes.md).

## O trabalho em um minuto

A prefeitura de São Paulo publica quem espera vaga na educação infantil, por distrito, e cada matrícula da rede municipal. Separadas, essas bases não dizem onde abrir vagas. O data warehouse junta fila, matrícula, ocupação das turmas, desfecho da matrícula e a população do Censo 2022 numa constelação de cinco fatos e catorze dimensões, e responde perguntas de gestor com oito consultas OLAP sobre os dados reais de 2015 a 2024. No pitch do Projeto 2, o data warehouse se chama CrecheMap.

O ponto de partida são os números: a fila de creche caiu 97% de 2015 a 2024, mas 3.633 crianças ainda esperavam. Quase sete em cada dez esperavam uma unidade específica, então falta vaga no lugar certo, e não vaga em geral.

| Número | O que mostra |
|---|---|
| -97% | fila de creche em junho, de 124.741 crianças (2015) para 3.633 (2024) |
| 2.502 de 3.633 | crianças da fila de creche de junho de 2024 que esperavam uma unidade específica; as outras 1.131 aceitavam qualquer unidade |
| 38.869 | matrículas de creche que, em junho de 2022, pareciam ativas no microdado sem estar: transferências sem data de fim |
| 0,42 s | tempo das oito consultas, somadas, sobre a carga real |
| 85% | da creche é rede conveniada, quase toda em jornada integral |
| 86 por 100 | matrículas por 100 crianças de 0 a 4 anos; 25 distritos abaixo de 50 e 25 acima de 100 |
| 13,4 milhões | matrículas carregadas, com 551 mil turmas e 26.889 setores censitários |

Em uma frase: o modelo diz onde falta vaga, se a vaga que existe está cheia e quantas crianças moram em cada lugar.

## Sobre a fila e os dados

**O que é a fila com opção por unidade específica?** É a criança cuja família escolheu esperar vaga numa unidade específica. A planilha da SME separa esse grupo de quem aceita qualquer unidade: em junho de 2024 eram 2.502 das 3.633 crianças na fila de creche, e nenhuma das que aceitavam qualquer unidade esperava havia mais de 30 dias. Por isso a pergunta é onde abrir vaga.

**De onde vêm as 38.869 matrículas a mais?** Em junho de 2022, o microdado tinha 378.954 matrículas de creche ativas, mas 340.085 alunos distintos: transferências e remanejamentos saem sem data de fim e parecem ativos. Por isso a consulta 5 usa a matrícula da própria planilha da fila e mostra a do microdado ao lado, com a diferença à vista.

**Os 0,42 segundo valem para qualquer computador?** Medimos num notebook do grupo, com o banco da carga real: as oito consultas somam 0,42 s (melhor de três execuções). Em outra máquina o valor muda, mas continua em fração de segundo para este volume.

**Por que o Tremembé?** É um exemplo do que o cruzamento mostra: em junho de 2024 o Tremembé tinha a segunda maior fila de creche da cidade (153) e 71,6 matrículas por 100 crianças de 0 a 4 anos, abaixo da média de 86, enquanto o Grajaú, o distrito com mais crianças, tinha 88 na fila. A consulta 7 traz os 96 distritos.

**Como um distrito passa de 100 matrículas por 100 crianças?** A matrícula conta onde a escola fica, e a população conta onde a criança mora. Escolas de alguns distritos recebem crianças dos vizinhos, como em Lajeado (169,7) e Cidade Tiradentes (157,3).

**Como sabem que os números estão certos?** Catorze verificações rodam depois de cada carga, sem nenhuma FALHA nos dados reais. A reconciliação entre as bases da SME fica abaixo de 1%, os testes automáticos passam e o projeto foi replicado do zero a partir do GitHub em 27 de outubro, com as oito consultas idênticas.

## Sobre o modelo

**Qual é o grão do fato Matrícula e por quê?** Um vínculo aluno-turma em um ano letivo, o grão mais fino publicado. Ele preserva o perfil e o desfecho de cada aluno, que se perdem em qualquer agregação, e os fatos Desfecho e Ocupação de Turma saem dele.

**Matrícula é uma tabela de fatos sem fato?** Ela usa a técnica das tabelas sem fato, com a ocorrência contada por um campo artificial igual a 1, mas tem uma medida, os dias de matrícula. Dias negativos publicados pela SME ficam nulos.

**Por que rollups encolhidos e não um grão único?** A fila é publicada por mês e etapa; a matrícula, por dia e série. Cada fato fica no seu grão, e Tempo, Ano Letivo, Etapa, Faixa Etária e Território são subconjuntos conformados das dimensões de grão mais fino. O drill-across agrega cada fato até o grão comum e une pelos atributos conformados.

**Por que fila e população são semiaditivas?** São estoques numa data. Somam entre distritos e etapas, mas somar a fila de fevereiro com a de abril conta a mesma criança duas vezes; no tempo se escolhe um mês.

**Onde está a capacidade das turmas?** Nenhuma fonte publica vagas por turma. Medimos a ocupação: alunos ativos em 30 de junho por turma em funcionamento. Estimar a capacidade por um limite normativo seria inventar um número fora das fontes.

**Por que nulo e não zero?** A quebra da fila por tempo de espera só existe a partir de setembro de 2020. Gravar zero antes disso faria a fila com mais de 30 dias desaparecer. Nulo quer dizer "não publicado".

**Por que junho nas comparações?** Junho é publicado em todos os anos de 2015 a 2024 e cai no meio do ano letivo; em dezembro quase nenhuma matrícula está ativa. Foi também o mês em que a reconciliação entre as bases ficou abaixo de 1%.

**Como garantem a integridade sem FOREIGN KEY no fato Matrícula?** Toda chave vem de junção interna com a dimensão na carga, e a verificação Q01 confere as 27 chaves estrangeiras dos cinco fatos depois de cada carga. Declarar as 11 restrições do fato grande levava o banco a cerca de 2 GB.

## Sobre os resultados e a proposta

**A Consulta 6 deu resultado negativo. Ela vale?** Vale. O drill-across mostra que a correlação entre fila de creche e abandono no fundamental, nas 13 DREs, troca de sinal de um ano para outro, de -0,27 a 0,56. A hipótese de que as duas andam juntas não se sustenta no nível de DRE.

**A prefeitura usa o data warehouse?** Não. As histórias das apresentações são cenários hipotéticos: mostram o que a prefeitura poderia decidir com ele. Os números dos cenários saem da carga com os dados reais.

**Por que São Paulo e não São Carlos?** São Paulo publica o microdado de cada matrícula e a fila por distrito, então a demanda é medida e não estimada. Matrícula, turma e desfecho vêm do registro de qualquer sistema escolar, e o Censo 2022 tem a população por setor de todos os municípios.

**O CrecheMap já funciona em São Carlos?** Ele foi testado só com os dados abertos de São Paulo. Para São Carlos, o desenho do data warehouse e as consultas serão reaproveitados, e a leitura das bases será adaptada: a população vem do Censo 2022 do IBGE, que já abrange a cidade; as matrículas, do Censo Escolar do INEP ou do sistema da Secretaria; a fila, da lista de espera da Secretaria Municipal de Educação; e o território passa a ser formado por bairros ou regiões, no lugar de distritos e Diretorias. O pitch propõe um piloto de três meses com a Secretaria Municipal de Educação de São Carlos.
