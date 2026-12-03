"""Números da apresentação do Projeto 2, tirados dos CSVs das consultas e do banco.

Lê data/relatorios/consultas/*.csv (saída de `python -m dw_sme consultar`) e, para
a divisão da fila por tipo de espera, o fato Fila no banco, em modo só leitura.
Grava docs/apresentacao2/dados.json, que o gerar.js usa nos gráficos e nos textos.

    .venv/Scripts/python docs/apresentacao2/dados_pitch.py
"""
from __future__ import annotations

import json
from pathlib import Path

import duckdb
import pandas as pd

RAIZ = Path(__file__).resolve().parents[2]
CONSULTAS = RAIZ / "data" / "relatorios" / "consultas"
BANCO = RAIZ / "data" / "dw" / "dw_sme.duckdb"
SAIDA = Path(__file__).with_name("dados.json")


def csv(nome: str) -> pd.DataFrame:
    return pd.read_csv(CONSULTAS / f"{nome}.csv")


def main() -> None:
    c5 = csv("c5_drill_across_fila_matricula")
    c7 = csv("c7_drill_across_populacao_matricula_fila")
    c8 = csv("c8_drill_down_ocupacao_turmas")
    c3 = csv("c3_slice_dice_creche_rede_jornada")
    c2 = csv("c2_roll_up_matricula_etapa")

    creche = c5[c5["etapa"] == "CRECHE"]
    por_ano = creche.groupby("ano")[["fila", "matriculas_planilha"]].sum()
    fila_ano = [
        {"ano": int(a), "fila": int(r.fila),
         "fora_da_rede": round(r.fila / (r.fila + r.matriculas_planilha), 4)}
        for a, r in por_ano.iterrows()
    ]

    # Fila de creche de junho de 2024 por DRE e por distrito (a DRE de cada distrito vem da C7).
    dre_do_distrito = dict(zip(c7["distrito"], c7["dre"], strict=True))
    jun24 = creche[creche["ano"] == 2024].copy()
    jun24["dre"] = jun24["distrito"].map(dre_do_distrito)
    assert jun24["dre"].notna().all(), "distrito sem DRE na C7"
    por_dre = jun24.groupby("dre")["fila"].sum().sort_values(ascending=False)
    dre_maior = por_dre.index[0]
    distritos_dre_maior = (jun24[jun24["dre"] == dre_maior]
                           .sort_values("fila", ascending=False)[["distrito", "fila"]])
    top_distritos = jun24.sort_values("fila", ascending=False).head(10)[["distrito", "dre", "fila"]]

    # Matrículas por 100 crianças de 0 a 4 anos (Censo 2022) por distrito.
    oferta = c7.sort_values("matriculas_por_100_criancas")[
        ["distrito", "dre", "criancas_0_4_residentes", "matriculas_0_4_ativas", "matriculas_por_100_criancas"]]
    total_criancas = int(c7["criancas_0_4_residentes"].sum())
    total_matriculas = int(c7["matriculas_0_4_ativas"].sum())

    # Crianças por turma de creche, por DRE, em 2019 e 2024.
    turmas = c8[(c8["etapa"] == "CRECHE") & (c8["nivel"].isin(["MUNICIPIO", "DRE"]))]
    turmas = turmas[["ano", "nivel", "dre", "alunos_por_turma", "turmas_ativas_junho", "alunos_ativos_junho"]]

    # Fila de junho de 2024 por tipo de espera, direto do fato Fila.
    with duckdb.connect(str(BANCO), read_only=True) as con:
        espera = con.execute("""
            SELECT sum(f.qtd_demanda_total), sum(f.qtd_demanda_com_opcao), sum(f.qtd_demanda_sem_opcao),
                   sum(f.qtd_demanda_sem_opcao_ate_30d), sum(f.qtd_demanda_sem_opcao_mais_30d)
            FROM dw.fato_fila f
            JOIN dw.dim_tempo t USING (chave_tempo)
            JOIN dw.dim_etapa e USING (chave_etapa)
            WHERE t.ano = 2024 AND t.mes = 6 AND e.codigo = 'CRECHE'
        """).fetchone()
        sem_datas_2021 = con.execute("""
            SELECT count(*) FILTER (WHERE d.data IS NULL), count(*)
            FROM dw.fato_matricula f
            JOIN dw.dim_ano_letivo a USING (chave_ano_letivo)
            JOIN dw.dim_data d ON d.chave_data = f.chave_data_inicio
            WHERE a.ano = 2021
        """).fetchone()

    matriculas_creche = (c2[(c2["agregacao"] == "ETAPA") & (c2["etapa"] == "CRECHE")]
                         .sort_values("ano")[["ano", "matriculas"]])

    # Os dez distritos com mais fila em junho de 2024, com a oferta por criança da C7 (data do Censo).
    oferta_do_distrito = dict(zip(c7["distrito"], c7["matriculas_por_100_criancas"], strict=True))
    top_distritos["matriculas_por_100_criancas"] = top_distritos["distrito"].map(oferta_do_distrito)

    # Correlação entre fila de creche por mil matrículas e abandono no fundamental, nas DREs, ano a ano (C6).
    c6 = csv("c6_drill_across_desfecho_fila_dre").dropna(
        subset=["fila_por_mil_matriculas_creche", "taxa_abandono_fundamental"])
    correlacao = []
    for ano, g in c6.groupby("ano"):
        if len(g) >= 3:
            r = g["fila_por_mil_matriculas_creche"].corr(g["taxa_abandono_fundamental"])
            correlacao.append({"ano": int(ano), "correlacao": round(r, 2), "dres": int(len(g))})
    tres_maiores = por_dre.head(3)

    dados = {
        "fila_creche_junho": fila_ano,
        "fila_jun2024_por_dre": [{"dre": d, "fila": int(v)} for d, v in por_dre.items()],
        "dre_com_maior_fila": dre_maior,
        "fila_jun2024_distritos_da_dre_maior": distritos_dre_maior.to_dict("records"),
        "fila_jun2024_top10_distritos": top_distritos.to_dict("records"),
        "espera_jun2024": dict(zip(["total", "com_opcao", "sem_opcao", "sem_opcao_ate_30d", "sem_opcao_mais_30d"],
                                   [int(x or 0) for x in espera], strict=True)),
        "oferta_por_100_criancas": oferta.to_dict("records"),
        "oferta_municipio": {"criancas_0_4": total_criancas, "matriculas_0_4": total_matriculas,
                             "por_100": round(100 * total_matriculas / total_criancas, 1),
                             "distritos_abaixo_de_50": int((c7["matriculas_por_100_criancas"] < 50).sum()),
                             "distritos_acima_de_100": int((c7["matriculas_por_100_criancas"] > 100).sum())},
        "criancas_por_turma_creche": turmas.to_dict("records"),
        "rede_creche": c3.to_dict("records"),
        "matriculas_creche_por_ano": matriculas_creche.to_dict("records"),
        "matriculas_2021_sem_data_de_inicio": {"sem_data": int(sem_datas_2021[0]), "total": int(sem_datas_2021[1])},
        "correlacao_fila_abandono": correlacao,
        "tres_maiores_dres": {"dres": list(tres_maiores.index), "fila": int(tres_maiores.sum()),
                              "parte": round(float(tres_maiores.sum()) / float(por_dre.sum()), 3)},
    }
    SAIDA.write_text(json.dumps(dados, ensure_ascii=False, indent=1, default=float), encoding="utf-8")
    print(f"gravado {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
