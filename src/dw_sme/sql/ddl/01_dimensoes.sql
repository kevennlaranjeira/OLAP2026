-- =============================================================================
-- Dimensões do data warehouse da rede municipal de educação de São Paulo
-- Todas as dimensões usam chave primária artificial (inteiro sequencial).
-- As chaves naturais da origem ficam guardadas como atributos.
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS dw;

-- Tempo, grão de mês. Usada pelo fato de fila, que é publicado por mês de referência, e pelo fato de
-- população, no mês de referência do Censo 2022.
-- Hierarquias: mês ≤ trimestre ≤ semestre ≤ ano  e  mês ≤ bimestre ≤ ano
CREATE TABLE dw.dim_tempo (
    chave_tempo              INTEGER PRIMARY KEY,
    data_referencia          DATE     NOT NULL UNIQUE,   -- primeiro dia do mês
    ano_mes                  VARCHAR  NOT NULL,          -- 'AAAA-MM', só para leitura
    mes                      SMALLINT NOT NULL,
    nome_mes                 VARCHAR  NOT NULL,
    bimestre                 SMALLINT NOT NULL,
    trimestre                SMALLINT NOT NULL,
    semestre                 SMALLINT NOT NULL,
    ano                      SMALLINT NOT NULL
);
-- Saíram daqui `fila_publicada` (o mês com fila publicada é o mês que tem linhas em fato_fila)
-- e `observacao` (nota técnica da fonte, agora em dw.meta_publicacao_mes).

-- Data, grão de dia. Usada com visão para dois papéis no fato de matrícula
-- (data de início e data de fim), como a Dimensão Data do artigo da disciplina.
-- Conformada com dim_tempo por (ano, mes).
-- Hierarquias: dia ≤ mês ≤ trimestre ≤ semestre ≤ ano  e  dia ≤ mês ≤ bimestre ≤ ano
-- A linha com data nula é o membro 'não informada' (2021 não publicou datas).
CREATE TABLE dw.dim_data (
    chave_data               INTEGER PRIMARY KEY,
    data                     DATE UNIQUE,
    dia                      SMALLINT,
    mes                      SMALLINT,
    nome_mes                 VARCHAR,
    bimestre                 SMALLINT,
    trimestre                SMALLINT,
    semestre                 SMALLINT,
    ano                      SMALLINT,
    dia_semana               SMALLINT,                   -- 1 = segunda ... 7 = domingo
    nome_dia_semana          VARCHAR,
    fim_de_semana            BOOLEAN
);

-- Ano letivo, grão de ano. Rollup encolhido de dim_tempo, conformado pelo atributo `ano`.
-- Usada pelos fatos de matrícula, de desfecho e de ocupação de turma, publicados por ano letivo.
-- `qualidade_codigo_escola` e `observacao` saíram daqui: descrevem o arquivo do microdado
-- publicado para o ano, não o ano letivo, e estão em dw.meta_microdado_ano.
CREATE TABLE dw.dim_ano_letivo (
    chave_ano_letivo         INTEGER PRIMARY KEY,
    ano                      SMALLINT NOT NULL UNIQUE
);

-- Território, grão de distrito (os 96 distritos do município).
-- Hierarquia: distrito ≤ DRE ≤ município ≤ UF ≤ região ≤ país
-- A participação da DRE saiu daqui (é medida da regra de carga, não atributo do distrito):
-- está em dw.meta_dre_distrito, fora das estrelas.
CREATE TABLE dw.dim_territorio (
    chave_territorio         INTEGER PRIMARY KEY,
    distrito                 VARCHAR  NOT NULL UNIQUE,
    dre                      VARCHAR,                    -- DRE predominante do distrito
    municipio                VARCHAR  NOT NULL,
    uf                       VARCHAR  NOT NULL,
    regiao                   VARCHAR  NOT NULL,          -- SUDESTE
    pais                     VARCHAR  NOT NULL           -- BRASIL
);

-- Escola, mudança lenta tipo 2: uma linha por versão.
-- Nome, tipo, distrito e DRE abrem versão nova; setor e situação são tipo 1 dentro da versão.
-- Hierarquia: escola ≤ tipo de unidade ≤ rede
CREATE TABLE dw.dim_escola (
    chave_escola             INTEGER PRIMARY KEY,
    cod_escola               VARCHAR  NOT NULL,          -- código SME, ou SINT-... quando sintético
    codigo_sintetico         BOOLEAN  NOT NULL,
    versao                   SMALLINT NOT NULL,
    ano_inicio               SMALLINT NOT NULL,
    ano_fim                  SMALLINT NOT NULL,
    versao_atual             BOOLEAN  NOT NULL,
    nome_escola              VARCHAR,
    tipo_escola              VARCHAR,
    rede                     VARCHAR  NOT NULL,          -- DIRETA | CONVENIADA | OUTRAS SECRETARIAS | PARTICULAR
    distrito                 VARCHAR,
    dre                      VARCHAR,
    setor_sme                VARCHAR,                    -- setor administrativo da SME (não é setor censitário)
    situacao                 VARCHAR,
    UNIQUE (cod_escola, versao)
);

-- Etapa de ensino, grão de etapa. Rollup encolhido de dim_serie, conformado por `codigo`.
-- Usada pelo fato de fila, que a prefeitura publica por etapa.
-- Hierarquia: etapa ≤ nível
CREATE TABLE dw.dim_etapa (
    chave_etapa              INTEGER PRIMARY KEY,
    codigo                   VARCHAR  NOT NULL UNIQUE,
    etapa                    VARCHAR  NOT NULL,
    nivel                    VARCHAR  NOT NULL,
    ordem                    SMALLINT NOT NULL
);

-- Série, grão de série (combinação de modalidade, segmento e série publicada).
-- Hierarquias paralelas: série ≤ etapa ≤ nível  e  série ≤ ciclo
-- (o ciclo interdisciplinar atravessa a fronteira entre anos iniciais e finais)
CREATE TABLE dw.dim_serie (
    chave_serie              INTEGER PRIMARY KEY,
    modalidade               VARCHAR  NOT NULL,
    segmento                 VARCHAR,
    serie                    VARCHAR,
    ciclo                    VARCHAR,
    ordem_serie              SMALLINT,
    educacao_especial        BOOLEAN  NOT NULL,
    codigo_etapa             VARCHAR  NOT NULL,          -- chave natural da dim_etapa (conformidade)
    etapa                    VARCHAR  NOT NULL,
    nivel                    VARCHAR  NOT NULL
);

-- Turno da turma. Hierarquia: turno ≤ jornada ≤ período do dia
CREATE TABLE dw.dim_turno (
    chave_turno              INTEGER PRIMARY KEY,
    turno                    VARCHAR  NOT NULL,
    jornada                  VARCHAR  NOT NULL,          -- PARCIAL DIURNO | NOTURNO | INTEGRAL
    periodo_dia              VARCHAR  NOT NULL,          -- DIURNO | NOTURNO | NAO INFORMADO
    origem_turno             VARCHAR  NOT NULL,          -- PUBLICADO | CODIGO_2021 | HORARIO | NAO_INFORMADO
    UNIQUE (turno, origem_turno)
);

-- Idade em 31 de março do ano letivo.
-- Hierarquias paralelas: idade ≤ faixa escolar  e  idade ≤ grupo etário  e  idade ≤ faixa IBGE ≤ faixa agregada
-- (faixa escolar não cabe em grupo etário: 11 a 14 tem criança e adolescente; 30 ou mais, adulto e idoso;
--  a faixa agregada respeita os cortes quinquenais do IBGE, o que o grupo etário não faz)
CREATE TABLE dw.dim_idade (
    chave_idade              INTEGER PRIMARY KEY,
    idade                    SMALLINT UNIQUE,            -- nulo = não informada
    faixa_escolar            VARCHAR  NOT NULL,
    faixa_ibge               VARCHAR  NOT NULL,
    faixa_agregada           VARCHAR  NOT NULL,          -- 0 A 14 | 15 A 29 | 30 A 59 | 60 OU MAIS
    grupo_etario             VARCHAR  NOT NULL
);

-- Perfil do aluno (bugiganga de atributos descritivos de baixa cardinalidade).
CREATE TABLE dw.dim_perfil_aluno (
    chave_perfil_aluno       INTEGER PRIMARY KEY,
    codigo_combinacao        VARCHAR  NOT NULL UNIQUE,
    sexo                     VARCHAR  NOT NULL,
    raca_cor                 VARCHAR  NOT NULL,
    altas_habilidades        BOOLEAN,
    idade_estimada           BOOLEAN  NOT NULL
);

-- Deficiência (bugiganga dos 17 indicadores DEF_*).
-- codigo_combinacao: 17 posições, '1' presente, '0' ausente, '-' não coletado naquele ano.
CREATE TABLE dw.dim_deficiencia (
    chave_deficiencia        INTEGER PRIMARY KEY,
    codigo_combinacao        VARCHAR  NOT NULL UNIQUE,
    possui_deficiencia       BOOLEAN  NOT NULL,
    qtd_deficiencias         SMALLINT NOT NULL,
    autismo                  BOOLEAN, surdez_leve BOOLEAN, surdez_severa BOOLEAN,
    surdez_unilateral        BOOLEAN, intelectual BOOLEAN, multipla BOOLEAN,
    cegueira                 BOOLEAN, baixa_visao BOOLEAN, surdocegueira BOOLEAN,
    transtorno_desintegrativo BOOLEAN, sindrome_asperger BOOLEAN, sindrome_rett BOOLEAN,
    fisica_sem_cadeira       BOOLEAN, fisica_cadeirante BOOLEAN, visao_monocular BOOLEAN,
    paralisia_cerebral       BOOLEAN, sindrome_down BOOLEAN
);

-- Situação da matrícula (bugiganga dos 12 indicadores SIT_AL_* mais a situação textual).
-- desfecho: resumo exclusivo com prioridade explícita (ver transformacao/situacao.py).
CREATE TABLE dw.dim_situacao_matricula (
    chave_situacao           INTEGER PRIMARY KEY,
    codigo_combinacao        VARCHAR  NOT NULL UNIQUE,
    situacao_matricula       VARCHAR,
    desfecho                 VARCHAR  NOT NULL,
    aprovado BOOLEAN, reprovado BOOLEAN, abandono BOOLEAN, concluido BOOLEAN,
    transferido BOOLEAN, falecido BOOLEAN, nao_compareceu BOOLEAN, excluido BOOLEAN,
    cessado BOOLEAN, remanejado BOOLEAN, reclassificado BOOLEAN, ativo BOOLEAN
);

-- Faixa etária do IBGE, grão de faixa quinquenal (0 a 4, 5 a 9, ...). Rollup encolhido
-- de dim_idade, conformado pelo atributo `faixa_ibge`. Usada pelo fato de população,
-- que o Censo 2022 publica por grupo de idade, e não por idade simples.
-- A faixa agregada repete a de dim_idade (conformidade); a hierarquia é declarada lá.
-- idade_inicial, idade_final e variavel_ibge são descritivos.
CREATE TABLE dw.dim_faixa_etaria (
    chave_faixa_etaria       INTEGER  PRIMARY KEY,
    faixa_ibge               VARCHAR  NOT NULL UNIQUE,   -- mesmo rótulo de dim_idade.faixa_ibge
    faixa_agregada           VARCHAR  NOT NULL,          -- mesmo rótulo de dim_idade.faixa_agregada
    idade_inicial            SMALLINT NOT NULL,
    idade_final              SMALLINT,                   -- nulo na faixa aberta (70 anos ou mais)
    variavel_ibge            VARCHAR  NOT NULL,          -- V01031 ... V01041 do tema Demografia
    ordem                    SMALLINT NOT NULL
);

-- Setor censitário do IBGE (Censo 2022), grão de setor. É a menor unidade territorial
-- publicada pelo Censo. Conformada com dim_territorio pelo atributo `distrito`.
-- Hierarquia: setor censitário ≤ distrito ≤ DRE ≤ município ≤ UF ≤ região ≤ país
-- Do distrito para cima, os níveis vêm de dim_territorio. O subdistrito do código do IBGE não entra
-- porque em São Paulo ele é sempre 00 (96 subdistritos para 96 distritos) e não acrescenta nível.
CREATE TABLE dw.dim_setor_censitario (
    chave_setor_censitario   INTEGER  PRIMARY KEY,
    cd_setor                 VARCHAR  NOT NULL UNIQUE,   -- 15 dígitos: UF, município, distrito, subdistrito, setor
    cd_distrito_ibge         VARCHAR  NOT NULL,          -- 9 primeiros dígitos do setor
    nome_distrito_ibge       VARCHAR,                    -- grafia publicada pelo IBGE (com acento)
    distrito                 VARCHAR  NOT NULL,          -- forma normalizada, chave de dim_territorio
    municipio                VARCHAR  NOT NULL,
    uf                       VARCHAR  NOT NULL,
    regiao                   VARCHAR  NOT NULL,          -- SUDESTE
    pais                     VARCHAR  NOT NULL           -- BRASIL
);

-- =============================================================================
-- Metadados fora das estrelas
-- Atributos que descrevem a origem ou a qualidade do dado, e não a dimensão em
-- que estavam. Nenhum fato aponta para estas tabelas.
-- =============================================================================

-- Quanto a regra "DRE predominante do distrito" acerta em cada distrito.
-- Saiu de dim_territorio.participacao_dre: é uma fração medida na carga, não um
-- atributo descritivo do distrito.
CREATE TABLE dw.meta_dre_distrito (
    distrito                 VARCHAR  NOT NULL,
    dre                      VARCHAR,                    -- DRE predominante
    participacao_dre         DOUBLE,                     -- fração das matrículas do distrito nessa DRE
    PRIMARY KEY (distrito)
);

-- O arquivo do microdado publicado para cada ano letivo: a qualidade do código da escola
-- e as limitações medidas no próprio dado. Saiu de dim_ano_letivo (qualidade_codigo_escola
-- e observacao). A carga do fato de matrícula lê a qualidade daqui para anular o código da
-- matrícula nos anos com código corrompido; as verificações Q08 e Q10 também.
CREATE TABLE dw.meta_microdado_ano (
    ano                      SMALLINT NOT NULL,
    qualidade_codigo_escola  VARCHAR  NOT NULL,          -- CONFIAVEL | CONSISTENTE_NO_ANO | CORROMPIDO
    observacao               VARCHAR,                    -- limitações do microdado daquele ano
    PRIMARY KEY (ano)
);

-- Notas técnicas de cada publicação, por fonte e mês de referência. Saiu de dim_tempo.observacao.
-- FILA: uma linha por planilha de fila publicada no recorte, com as notas do rodapé (ou nula).
-- CENSO: o mês de referência do Censo 2022, com a data exata da contagem.
CREATE TABLE dw.meta_publicacao_mes (
    fonte                    VARCHAR  NOT NULL,          -- FILA | CENSO
    ano_mes                  VARCHAR  NOT NULL,          -- 'AAAA-MM', o mesmo de dim_tempo
    observacao               VARCHAR,
    PRIMARY KEY (fonte, ano_mes)
);
