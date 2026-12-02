"""Funções de apoio dos notebooks de ETL.

Os notebooks só chamam: a lógica do pipeline fica no pacote `dw_sme` e as consultas de inspeção ficam aqui.
Nada aqui altera dados: o banco é aberto só para leitura e os Parquet só são lidos.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import unicodedata
from functools import cache
from pathlib import Path

import duckdb
import pandas as pd

from dw_sme.config import Configuracao
from dw_sme.extracao import arquivos, fontes
from dw_sme.texto_sql import literal
from dw_sme.transformacao import microdados


def raiz() -> Path:
    """Raiz do repositório (a pasta do pyproject.toml), achada a partir da pasta atual."""
    pasta = Path.cwd().resolve()
    while not (pasta / "pyproject.toml").exists():
        if pasta.parent == pasta:
            raise FileNotFoundError("pyproject.toml não encontrado: abra o notebook dentro do repositório")
        pasta = pasta.parent
    return pasta


def preparar_ambiente() -> Configuracao:
    """Vai para a raiz do repositório (o pipeline usa caminhos relativos a ela) e devolve a configuração padrão."""
    os.chdir(raiz())
    pd.set_option("display.max_columns", 40)
    pd.set_option("display.max_colwidth", 90)
    pd.set_option("display.width", 200)
    return Configuracao(log=lambda *_: None)


def br(numero: float, casas: int = 0) -> str:
    """Número no formato brasileiro: 13.412.178 e 13,4."""
    texto = f"{numero:,.{casas}f}"
    return texto.replace(",", "§").replace(".", ",").replace("§", ".")


# ----------------------------------------------------------------------------- banco

def banco(cfg: Configuracao) -> duckdb.DuckDBPyConnection:
    """Conexão só de leitura com o data warehouse carregado."""
    if not cfg.banco.exists():
        raise FileNotFoundError(f"{cfg.banco} não existe: rode `python -m dw_sme carregar` antes")
    return duckdb.connect(str(cfg.banco), read_only=True)


def sql(con: duckdb.DuckDBPyConnection, consulta: str, params: list | None = None) -> pd.DataFrame:
    return con.execute(consulta, params or []).df()


def tabelas(con: duckdb.DuckDBPyConnection) -> pd.DataFrame:
    """Tabelas do esquema dw com o número de linhas e de colunas, agrupadas por tipo."""
    nomes = [r[0] for r in con.execute("""SELECT table_name FROM information_schema.tables
                                          WHERE table_schema = 'dw' AND table_type = 'BASE TABLE'
                                          ORDER BY table_name""").fetchall()]
    linhas = []
    for t in nomes:
        tipo = "fato" if t.startswith("fato_") else "dimensão" if t.startswith("dim_") else "metadados"
        n = con.execute(f"SELECT count(*) FROM dw.{t}").fetchone()[0]
        c = con.execute("SELECT count(*) FROM information_schema.columns WHERE table_schema = 'dw' AND table_name = ?",
                        [t]).fetchone()[0]
        linhas.append({"tipo": tipo, "tabela": t, "linhas": n, "colunas": c})
    return pd.DataFrame(linhas).sort_values(["tipo", "tabela"], ignore_index=True)


def colunas(con: duckdb.DuckDBPyConnection, tabela: str) -> list[str]:
    return [r[0] for r in con.execute(
        "SELECT column_name FROM information_schema.columns WHERE table_schema = 'dw' AND table_name = ? "
        "ORDER BY ordinal_position", [tabela]).fetchall()]


# ----------------------------------------------------------------------------- camada bruta (Parquet)

def parquets(cfg: Configuracao) -> pd.DataFrame:
    """Um Parquet por arquivo de escolarização, com ano, tamanho em disco e número de colunas."""
    linhas = []
    con = duckdb.connect()
    for p in sorted(cfg.dir_bruto.glob("ano=*/*.parquet")):
        n_col = len(con.execute(f"DESCRIBE SELECT * FROM read_parquet({literal(p)})").fetchall())
        linhas.append({"ano": int(p.parent.name.split("=")[1]), "arquivo": p.name,
                       "MB": round(p.stat().st_size / 1e6, 1), "colunas": n_col})
    con.close()
    return pd.DataFrame(linhas)


def registro_preparacao(cfg: Configuracao) -> pd.DataFrame:
    """O que a etapa preparar gravou em _preparacao.json: encoding, separador e linhas de cada CSV."""
    dados = json.loads((cfg.dir_bruto / "_preparacao.json").read_text(encoding="utf-8"))
    return pd.DataFrame(dados).sort_values(["ano", "membro"], ignore_index=True)


def tamanhos_dentro_dos_pacotes(cfg: Configuracao) -> pd.DataFrame:
    """Tamanho descompactado de cada arquivo dentro dos pacotes, lido do índice do 7-Zip (não extrai nada)."""
    sete = arquivos.localizar_7zip()
    if sete is None:
        raise RuntimeError("7-Zip não encontrado; ele lê o índice dos pacotes .rar")
    linhas = []
    for pacote in sorted(cfg.dir_raw_microdados.glob("*.*")):
        if pacote.suffix.lower() not in (".zip", ".rar"):
            continue
        saida = subprocess.run([str(sete), "l", "-slt", "-ba", "-sccUTF-8", str(pacote)],
                               capture_output=True, check=True).stdout.decode("utf-8", "replace")
        atual: dict[str, str] = {}
        for linha in saida.splitlines() + [""]:
            if not linha.strip():
                e_arquivo = not atual.get("Attributes", "D").startswith("D")
                if atual.get("Path") and atual.get("Size", "").isdigit() and e_arquivo:
                    membro = atual["Path"].replace("\\", "/")
                    linhas.append({"pacote": pacote.name, "membro": membro,
                                   "ano_escolarizacao": fontes.ano_do_membro_escolarizacao(membro),
                                   "MB_descompactado": round(int(atual["Size"]) / 1e6, 1),
                                   "MB_pacote": round(pacote.stat().st_size / 1e6, 1)})
                atual = {}
                continue
            chave, _, valor = linha.partition(" = ")
            atual[chave.strip()] = valor.strip()
    return pd.DataFrame(linhas)


@cache
def _sql_matricula(dir_bruto: str) -> str:
    con = duckdb.connect()
    partes = []
    for p in sorted(Path(dir_bruto).glob("ano=*/*.parquet")):
        fonte = f"read_parquet({literal(p)})"
        cols = [r[0] for r in con.execute(f"DESCRIBE SELECT * FROM {fonte}").fetchall()]
        partes.append(microdados.sql_staging(fonte, int(p.parent.name.split("=")[1]), p.stem, cols))
    con.close()
    return "\nUNION ALL BY NAME\n".join(partes)


def matriculas_brutas(cfg: Configuracao) -> duckdb.DuckDBPyConnection:
    """Conexão em memória com a visão `matricula`: os Parquet com as colunas levadas ao nome canônico.

    É o mesmo SELECT que a carga usa para montar o staging, mas como visão: nada é gravado, e cada consulta
    lê dos Parquet só as colunas que usa.
    """
    con = duckdb.connect()
    con.execute("CREATE VIEW matricula AS " + _sql_matricula(str(cfg.dir_bruto)))
    return con


def padrao(valor: str | None) -> str | None:
    """Forma de um texto, para agrupar valores parecidos: dígito vira 9, letra vira A, o resto fica."""
    if valor is None:
        return None
    return re.sub(r"[^\W\d_]", "A", re.sub(r"\d", "9", str(valor)))


def grafias_distrito(cfg: Configuracao, mat: duckdb.DuckDBPyConnection,
                     con: duckdb.DuckDBPyConnection) -> pd.DataFrame:
    """Como cada fonte escreve o nome do distrito: microdado, planilhas da fila e Censo do IBGE.

    Da fila vem a primeira célula de cada linha das planilhas, como está no CSV; ficam só as que, normalizadas,
    são distritos (o resto é cabeçalho, linha TOTAL e notas do rodapé).
    """
    from dw_sme.transformacao import fila, normalizacao

    micro = [r[0] for r in mat.execute("SELECT DISTINCT distrito FROM matricula WHERE distrito IS NOT NULL").fetchall()]
    conhecidos = {normalizacao.distrito(x) for x in micro}
    da_fila = set()
    for p in sorted(cfg.dir_raw_fila.glob("*.csv")):
        for linha in fila._linhas_csv(p):
            if linha and normalizacao.distrito(linha[0]) in conhecidos:
                da_fila.add(linha[0])
    ibge = [r[0] for r in con.execute("SELECT DISTINCT nome_distrito_ibge FROM dw.dim_setor_censitario "
                                      "WHERE nome_distrito_ibge IS NOT NULL").fetchall()]
    linhas = [{"fonte": f, "bruto": b} for f, nomes in
              (("microdado", micro), ("fila", sorted(da_fila)), ("IBGE", ibge)) for b in nomes]
    df = pd.DataFrame(linhas)
    df["normalizado"] = df["bruto"].map(normalizacao.distrito)
    return df


def resumo_grafias(grafias: pd.DataFrame) -> pd.DataFrame:
    """Quantas grafias cada fonte tem e que tipo de diferença aparece nelas."""
    def sem_acento(s: str) -> str:
        return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()

    g = grafias.assign(
        com_acento=grafias["bruto"].map(lambda s: s != sem_acento(s)),
        com_minusculas=grafias["bruto"].map(lambda s: s != s.upper()),
        espaco_sobrando=grafias["bruto"].map(lambda s: s != " ".join(s.split())),
    )
    return g.groupby("fonte", sort=False).agg(
        grafias=("bruto", "nunique"), distritos=("normalizado", "nunique"), com_acento=("com_acento", "sum"),
        com_minusculas=("com_minusculas", "sum"), espaco_sobrando=("espaco_sobrando", "sum"))


def colunas_de_origem(cfg: Configuracao, canonicas: list[str]) -> pd.DataFrame:
    """Para cada ano, de qual coluna publicada vem cada coluna canônica (os nomes mudam ao longo da série)."""
    con = duckdb.connect()
    linhas = []
    for p in sorted(cfg.dir_bruto.glob("ano=*/*.parquet")):
        cols = [r[0] for r in con.execute(f"DESCRIBE SELECT * FROM read_parquet({literal(p)})").fetchall()]
        expr = microdados.expressoes(cols)
        linha = {"ano": int(p.parent.name.split("=")[1]), "arquivo": p.stem}
        for c in canonicas:
            e = expr.get(c, "")
            linha[c] = "(ausente)" if "NULL" in e else e.replace('"', "")
        linhas.append(linha)
    con.close()
    return pd.DataFrame(linhas)
