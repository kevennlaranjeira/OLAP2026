"""Conferências sobre o banco carregado com os dados reais (data/dw/dw_sme.duckdb).

Os outros testes usam dados sintéticos e rodam em qualquer lugar. Estes conferem o resultado da carga real contra
a linha de base registrada (T1 do Projeto 2) e são pulados quando o banco não existe, como no CI:

    python -m dw_sme tudo
    python -m pytest -m dados_reais

Se a prefeitura ou o IBGE republicarem os arquivos, os volumes podem mudar; aí a linha de base deve ser revista,
não o teste afrouxado.
"""
import duckdb
import pytest

from dw_sme.config import Configuracao
from dw_sme.preparacao import preparar_fila
from dw_sme.qualidade import verificacoes as q

pytestmark = pytest.mark.dados_reais

CFG = Configuracao(log=lambda *_: None)
if not CFG.banco.exists():
    pytest.skip(f"{CFG.banco} não existe: rode `python -m dw_sme tudo` antes", allow_module_level=True)

LINHA_DE_BASE = {"fato_matricula": 13_412_178, "fato_fila": 33_792, "fato_desfecho": 159_369,
                 "fato_turma": 551_264, "fato_populacao": 295_779}
ALERTAS_ESPERADOS = {"Q05", "Q06", "Q07", "Q10", "Q12"}


@pytest.fixture(scope="module")
def con():
    c = duckdb.connect(str(CFG.banco), read_only=True)
    yield c
    c.close()


@pytest.fixture(scope="module")
def verificacoes(con):
    _, fila_meta = preparar_fila(CFG)
    return {v.codigo: v for v in q.verificar(con, fila_meta)}


def um(con, sql):
    return con.execute(sql).fetchone()[0]


@pytest.mark.parametrize("fato", LINHA_DE_BASE)
def test_volume_do_fato_igual_a_linha_de_base(con, fato):
    assert um(con, f"SELECT count(*) FROM dw.{fato}") == LINHA_DE_BASE[fato]


def test_nenhuma_verificacao_falha(verificacoes):
    falhas = {c: v.resumo for c, v in verificacoes.items() if v.status == q.FALHA}
    assert not falhas


def test_alertas_sao_os_da_linha_de_base(verificacoes):
    # os cinco ALERTA registram defeitos conhecidos das fontes; um ALERTA novo é um defeito novo a investigar
    assert {c for c, v in verificacoes.items() if v.status == q.ALERTA} == ALERTAS_ESPERADOS


def test_hierarquias_e_conformidade_completas(verificacoes):
    assert len(verificacoes["Q13"].detalhe) == 29
    assert len(verificacoes["Q14"].detalhe) == 11


@pytest.mark.parametrize(("dimensao", "condicao"), [
    ("dim_territorio", "distrito = 'NAO INFORMADO'"),
    ("dim_idade", "idade IS NULL"),
    ("dim_data", "data IS NULL"),
])
def test_membro_nao_informado_existe(con, dimensao, condicao):
    # quando a fonte não informa o valor, o fato aponta para este membro, nunca para nulo
    assert um(con, f"SELECT count(*) FROM dw.{dimensao} WHERE {condicao}") == 1


def test_todo_turno_foi_resolvido(con):
    # Turno não precisa do membro "não informado": descrição, código de 2021 ou horário resolvem todas as turmas
    origens = {r[0] for r in con.execute("SELECT DISTINCT origem_turno FROM dw.dim_turno").fetchall()}
    assert origens == {"PUBLICADO", "CODIGO_2021", "HORARIO"}


def test_territorio_tem_os_96_distritos_das_tres_fontes(con):
    assert um(con, "SELECT count(*) FROM dw.dim_territorio WHERE distrito <> 'NAO INFORMADO'") == 96
    assert um(con, "SELECT count(DISTINCT distrito) FROM dw.dim_setor_censitario") == 96


def test_codigo_da_matricula_nulo_so_nos_anos_corrompidos(con):
    por_ano = con.execute("""
        SELECT m.qualidade_codigo_escola, count(f.cd_matricula_origem) AS com_codigo, count(*) AS matriculas
        FROM dw.fato_matricula f JOIN dw.dim_ano_letivo a USING (chave_ano_letivo)
        JOIN dw.meta_microdado_ano m ON m.ano = a.ano GROUP BY 1""").fetchall()
    for qualidade, com_codigo, matriculas in por_ano:
        assert com_codigo == (0 if qualidade == "CORROMPIDO" else matriculas), qualidade
