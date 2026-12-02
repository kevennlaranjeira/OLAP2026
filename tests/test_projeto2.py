"""Mudanças do modelo pedidas no retorno do Projeto 1 (docs/13): o que cada uma garante.

- medidas de junho do fato de turma são semiaditivas: nenhuma consulta as soma entre anos;
- os atributos que descreviam a fonte saíram de Tempo e Ano Letivo sem perder informação;
- as hierarquias e as regras de conformidade novas valem nos dados.
"""
import re
import shutil

import duckdb
import pytest

from dw_sme.carga import carregar
from dw_sme.config import Configuracao
from dw_sme.consultas import executar
from dw_sme.qualidade import verificacoes as q

MEDIDAS_DE_JUNHO = ("qtd_matriculas_ativas_junho", "qtd_turmas_ativas_junho")


@pytest.fixture(scope="module")
def con(tmp_path_factory):
    from conftest import FIXTURES, _gravar, gravar_ibge, microdado_2019, microdado_2021, microdado_2023
    dados = tmp_path_factory.mktemp("projeto2") / "data"
    bruto = dados / "interim" / "bruto"
    _gravar(microdado_2019(), bruto / "ano=2019" / "Microdados_EOL_Matriculas_Ano_2019.parquet")
    _gravar(microdado_2021(), bruto / "ano=2021" / "Microdados_EOL_Matriculas_Ano_2021.parquet")
    infantil, _ = microdado_2023()
    _gravar(infantil, bruto / "ano=2023" / "Microdados_Matricula_EOL_Escolarizacao_Educacao_Infantil_2023.parquet")
    (dados / "raw" / "demanda").mkdir(parents=True)
    for f in (FIXTURES / "fila").glob("*.csv"):
        shutil.copy(f, dados / "raw" / "demanda" / f.name)
    gravar_ibge(dados / "raw" / "ibge")
    cfg = Configuracao(dir_dados=dados, banco=dados / "dw_p2.duckdb", log=lambda *_: None)
    carregar.carregar_tudo(cfg)
    c = duckdb.connect(str(cfg.banco), read_only=True)
    yield c
    c.close()


def _group_by(sql: str) -> list[str]:
    """Cláusulas GROUP BY de uma consulta, em minúsculas e numa linha só."""
    plano = " ".join(sql.lower().split())
    return re.findall(r"group by (.*?)(?: order by| having|\)|$)", plano)


# ----------------------------------------------------------------------------- medidas semiaditivas

@pytest.mark.parametrize("consulta", [c for c in executar.listar() if any(m in c.sql for m in MEDIDAS_DE_JUNHO)],
                         ids=lambda c: c.codigo)
def test_consulta_com_medida_de_junho_agrupa_por_ano(consulta):
    """Somar a medida de 30/06 entre anos contaria o mesmo aluno ou a mesma turma duas vezes."""
    grupos = _group_by(consulta.sql)
    assert grupos and all(re.search(r"\bano\b", g) for g in grupos), consulta.codigo


def test_ddl_marca_as_medidas_de_junho_como_semiaditivas():
    ddl = (carregar.resources.files("dw_sme") / "sql" / "ddl" / "02_fatos.sql").read_text(encoding="utf-8")
    for medida in MEDIDAS_DE_JUNHO:
        linha = next(x for x in ddl.splitlines() if x.strip().startswith(medida))
        assert "semiaditivo" in linha and "aditivo;" not in linha.replace("semiaditivo", ""), linha


def test_soma_entre_anos_e_maior_que_qualquer_ano(con):
    """A soma de dois retratos de junho não é o retrato de nenhuma data: é maior que cada ano isolado."""
    por_ano = con.execute("""
        SELECT a.ano, sum(t.qtd_matriculas_ativas_junho) AS ativas
        FROM dw.fato_turma t JOIN dw.dim_ano_letivo a USING (chave_ano_letivo)
        WHERE t.qtd_matriculas_ativas_junho IS NOT NULL GROUP BY 1""").fetchall()
    assert len(por_ano) >= 2       # 2021 não publicou datas e fica fora
    soma_entre_anos = sum(n for _, n in por_ano)
    assert all(soma_entre_anos > n for _, n in por_ano)


# ----------------------------------------------------------------------------- atributos que saíram

def test_mes_com_fila_publicada_vem_do_fato(con):
    """`fila_publicada` saiu de Tempo: o mês publicado é o que tem linhas no fato, e os metadados concordam."""
    no_fato = {r[0] for r in con.execute("""SELECT DISTINCT t.ano_mes FROM dw.fato_fila f
                                            JOIN dw.dim_tempo t USING (chave_tempo)""").fetchall()}
    nos_metadados = {r[0] for r in con.execute(
        "SELECT ano_mes FROM dw.meta_publicacao_mes WHERE fonte = 'FILA'").fetchall()}
    assert no_fato and no_fato == nos_metadados


def test_qualidade_do_codigo_por_ano_nos_metadados(con):
    linhas = dict(con.execute("SELECT ano, qualidade_codigo_escola FROM dw.meta_microdado_ano").fetchall())
    assert linhas[2019] == "CONFIAVEL" and linhas[2023] == "CORROMPIDO"
    # nos anos corrompidos o código da matrícula também é anulado, como antes
    nulos = con.execute("""SELECT count(*) FROM dw.fato_matricula f JOIN dw.dim_ano_letivo a USING (chave_ano_letivo)
                           WHERE a.ano = 2023 AND f.cd_matricula_origem IS NOT NULL""").fetchone()[0]
    assert nulos == 0


def test_consultas_c1_c5_c7_rodam_sem_fila_publicada(con):
    for consulta in executar.listar():
        assert "fila_publicada" not in consulta.sql, consulta.codigo
        if consulta.codigo in ("C1", "C5", "C7"):
            assert len(executar.executar(con, consulta)) > 0, consulta.codigo


# ----------------------------------------------------------------------------- hierarquias e conformidade

def test_hierarquias_novas_valem_nos_dados(con):
    v = q.hierarquias(con)
    novas = {("dim_territorio", "uf", "regiao"), ("dim_territorio", "regiao", "pais"),
             ("dim_turno", "jornada", "periodo_dia"), ("dim_idade", "faixa_ibge", "faixa_agregada"),
             ("dim_data", "ano+mes", "ano+bimestre")}
    conferidas = {(r.dimensao, r.nivel, r.agregado_em) for r in v.detalhe.itertuples()}
    assert novas <= conferidas
    assert len(v.detalhe) == 29 and v.status == q.OK


def test_conformidade_tem_as_regras_dos_atributos_repetidos(con):
    v = q.conformidade(con)
    regras = " | ".join(v.detalhe["regra"])
    assert len(v.detalhe) == 11
    for atributo in ("bimestre", "faixa agregada", "região e país"):
        assert atributo in regras
    assert v.detalhe.loc[v.detalhe.falha_do_modelo, "violacoes"].sum() == 0
