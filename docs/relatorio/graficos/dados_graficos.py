"""Dados dos gráficos das consultas, para o Apêndice C do relatório do Projeto 2.

Lê os CSV que `dw-sme consultar` grava em data/relatorios/consultas e grava nesta pasta um
CSV pequeno por gráfico, com os nomes de DRE e de distrito na grafia oficial. Os gráficos são
desenhados pelo pgfplots quando o relatório é compilado (apendice-c-consultas.tex), então os
números da figura são sempre os destes arquivos.

Uso, a partir da raiz do repositório:

    python docs/relatorio/graficos/dados_graficos.py [pasta dos CSV das consultas]
"""
from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd

PASTA = Path(__file__).resolve().parent
CONSULTAS = Path("data/relatorios/consultas")

NOMES_DRE = {
    "BUTANTA": "Butantã", "CAMPO LIMPO": "Campo Limpo", "CAPELA DO SOCORRO": "Capela do Socorro",
    "FREGUESIA/BRASILANDIA": "Freguesia/Brasilândia", "GUAIANASES": "Guaianases", "IPIRANGA": "Ipiranga",
    "ITAQUERA": "Itaquera", "JACANA/TREMEMBE": "Jaçanã/Tremembé", "PENHA": "Penha",
    "PIRITUBA/JARAGUA": "Pirituba/Jaraguá", "SANTO AMARO": "Santo Amaro", "SAO MATEUS": "São Mateus",
    "SAO MIGUEL": "São Miguel",
}

# Grafia da tabela "Regiões, Subprefeituras e Distritos Municipais" (SMUL/Geoinfo, 2023).
NOMES_DISTRITO = {
    "AGUA RASA": "Água Rasa", "ALTO DE PINHEIROS": "Alto de Pinheiros", "ANHANGUERA": "Anhanguera",
    "ARICANDUVA": "Aricanduva", "ARTUR ALVIM": "Artur Alvim", "BARRA FUNDA": "Barra Funda",
    "BELA VISTA": "Bela Vista", "BELEM": "Belém", "BOM RETIRO": "Bom Retiro",
    "BRAS": "Brás", "BRASILANDIA": "Brasilândia", "BUTANTA": "Butantã",
    "CACHOEIRINHA": "Cachoeirinha", "CAMBUCI": "Cambuci", "CAMPO BELO": "Campo Belo",
    "CAMPO GRANDE": "Campo Grande", "CAMPO LIMPO": "Campo Limpo", "CANGAIBA": "Cangaíba",
    "CAPAO REDONDO": "Capão Redondo", "CARRAO": "Carrão", "CASA VERDE": "Casa Verde",
    "CIDADE ADEMAR": "Cidade Ademar", "CIDADE DUTRA": "Cidade Dutra", "CIDADE LIDER": "Cidade Líder",
    "CIDADE TIRADENTES": "Cidade Tiradentes", "CONSOLACAO": "Consolação", "CURSINO": "Cursino",
    "ERMELINO MATARAZZO": "Ermelino Matarazzo", "FREGUESIA DO O": "Freguesia do Ó", "GRAJAU": "Grajaú",
    "GUAIANASES": "Guaianases", "IGUATEMI": "Iguatemi", "IPIRANGA": "Ipiranga",
    "ITAIM BIBI": "Itaim Bibi", "ITAIM PAULISTA": "Itaim Paulista", "ITAQUERA": "Itaquera",
    "JABAQUARA": "Jabaquara", "JACANA": "Jaçanã", "JAGUARA": "Jaguara",
    "JAGUARE": "Jaguaré", "JARAGUA": "Jaraguá", "JARDIM ANGELA": "Jardim Ângela",
    "JARDIM HELENA": "Jardim Helena", "JARDIM PAULISTA": "Jardim Paulista", "JARDIM SAO LUIS": "Jardim São Luís",
    "JOSE BONIFACIO": "José Bonifácio", "LAJEADO": "Lajeado", "LAPA": "Lapa",
    "LIBERDADE": "Liberdade", "LIMAO": "Limão", "MANDAQUI": "Mandaqui",
    "MARSILAC": "Marsilac", "MOEMA": "Moema", "MOOCA": "Mooca",
    "MORUMBI": "Morumbi", "PARELHEIROS": "Parelheiros", "PARI": "Pari",
    "PARQUE DO CARMO": "Parque do Carmo", "PEDREIRA": "Pedreira", "PENHA": "Penha",
    "PERDIZES": "Perdizes", "PERUS": "Perus", "PINHEIROS": "Pinheiros",
    "PIRITUBA": "Pirituba", "PONTE RASA": "Ponte Rasa", "RAPOSO TAVARES": "Raposo Tavares",
    "REPUBLICA": "República", "RIO PEQUENO": "Rio Pequeno", "SACOMA": "Sacomã",
    "SANTA CECILIA": "Santa Cecília", "SANTANA": "Santana", "SANTO AMARO": "Santo Amaro",
    "SAO DOMINGOS": "São Domingos", "SAO LUCAS": "São Lucas", "SAO MATEUS": "São Mateus",
    "SAO MIGUEL": "São Miguel", "SAO RAFAEL": "São Rafael", "SAPOPEMBA": "Sapopemba",
    "SAUDE": "Saúde", "SE": "Sé", "SOCORRO": "Socorro",
    "TATUAPE": "Tatuapé", "TREMEMBE": "Tremembé", "TUCURUVI": "Tucuruvi",
    "VILA ANDRADE": "Vila Andrade", "VILA CURUCA": "Vila Curuçá", "VILA FORMOSA": "Vila Formosa",
    "VILA GUILHERME": "Vila Guilherme", "VILA JACUI": "Vila Jacuí", "VILA LEOPOLDINA": "Vila Leopoldina",
    "VILA MARIA": "Vila Maria", "VILA MARIANA": "Vila Mariana", "VILA MATILDE": "Vila Matilde",
    "VILA MEDEIROS": "Vila Medeiros", "VILA PRUDENTE": "Vila Prudente", "VILA SONIA": "Vila Sônia",
}


def _ler(pasta: Path, nome: str) -> pd.DataFrame:
    return pd.read_csv(pasta / f"{nome}.csv")


def _gravar(df: pd.DataFrame, nome: str) -> None:
    # sem "_" nos nomes de arquivo e de coluna: o pacote underscore do relatório torna o "_" ativo
    df.to_csv(PASTA / f"{nome}.csv", index=False, encoding="utf-8")


def c1(pasta: Path) -> str:
    """Fila de creche por DRE e, na DRE de maior fila, por distrito (último mês publicado)."""
    df = _ler(pasta, "c1_drill_down_fila_territorio")
    dre = df[df["nivel"] == "DRE"].sort_values("criancas_na_fila")
    _gravar(pd.DataFrame({"rotulo": dre["dre"].map(NOMES_DRE), "fila": dre["criancas_na_fila"]}), "c1-dre")
    maior = dre.iloc[-1]["dre"]
    dist = df[(df["nivel"] == "DISTRITO") & (df["dre"] == maior)].sort_values("criancas_na_fila")
    _gravar(pd.DataFrame({"rotulo": dist["distrito"].map(NOMES_DISTRITO), "fila": dist["criancas_na_fila"]}),
            "c1-distritos")
    return f"{df['mes_referencia'].iloc[0]}; DRE ampliada: {maior}"


def c2(pasta: Path) -> str:
    """Matrículas por nível de ensino e ano, em milhares (os três maiores níveis)."""
    df = _ler(pasta, "c2_roll_up_matricula_etapa")
    niveis = df[df["agregacao"] == "NIVEL"].pivot_table(index="ano", columns="nivel", values="matriculas")
    saida = pd.DataFrame({
        "ano": niveis.index,
        "infantil": (niveis["EDUCACAO INFANTIL"] / 1000).round(1).values,
        "fundamental": (niveis["ENSINO FUNDAMENTAL"] / 1000).round(1).values,
        "eja": (niveis["EDUCACAO DE JOVENS E ADULTOS"] / 1000).round(1).values,
    })
    _gravar(saida, "c2-niveis")
    # as cinco etapas com mais matrículas em todos os anos, para o painel da abertura por etapa
    etapas = df[df["agregacao"] == "ETAPA"].pivot_table(index="ano", columns="etapa", values="matriculas")
    colunas = {"creche": "CRECHE", "pre": "PRE-ESCOLA", "fundini": "ENSINO FUNDAMENTAL - ANOS INICIAIS",
               "fundfin": "ENSINO FUNDAMENTAL - ANOS FINAIS", "ejafin": "EJA - ANOS FINAIS"}
    abertura = pd.DataFrame({"ano": etapas.index})
    for coluna, etapa in colunas.items():
        abertura[coluna] = (etapas[etapa] / 1000).round(1).values
    _gravar(abertura, "c2-etapas")
    outros = niveis.drop(columns=["EDUCACAO INFANTIL", "ENSINO FUNDAMENTAL", "EDUCACAO DE JOVENS E ADULTOS"])
    return f"maior valor anual dos demais níveis: {int(outros.max().max())}"


def c3(pasta: Path) -> str:
    """Matrículas de creche por rede e jornada, em 2019 e no ano mais recente."""
    df = _ler(pasta, "c3_slice_dice_creche_rede_jornada")
    df["rotulo"] = (df["rede"].str.capitalize() + " " + df["jornada"].str.lower()).str.replace(
        "parcial diurno", "parcial diurna")
    anos = sorted(df["ano"].unique())
    tab = df.pivot_table(index="rotulo", columns="ano", values="matriculas").sort_values(anos[-1])
    _gravar(pd.DataFrame({"rotulo": tab.index, "inicio": tab[anos[0]].values, "fim": tab[anos[-1]].values}), "c3")
    return f"anos {anos[0]} e {anos[-1]}"


def c4(pasta: Path) -> str:
    """Matrículas por DRE e jornada no ano mais recente, em milhares."""
    df = _ler(pasta, "c4_pivot_dre_jornada")
    df["total"] = df[["INTEGRAL", "PARCIAL DIURNO", "NOTURNO"]].sum(axis=1)
    df = df.sort_values("total")
    _gravar(pd.DataFrame({
        "rotulo": df["dre"].map(NOMES_DRE),
        "integral": (df["INTEGRAL"] / 1000).round(1),
        "parcial": (df["PARCIAL DIURNO"] / 1000).round(1),
        "noturno": (df["NOTURNO"] / 1000).round(1),
    }), "c4")
    return f"total {int(df['total'].sum())}"


def c5(pasta: Path) -> str:
    """Fila de creche em junho contra matrículas de creche ativas em 30 de junho, no município, em milhares."""
    df = _ler(pasta, "c5_drill_across_fila_matricula")
    creche = df[df["etapa"] == "CRECHE"].groupby("ano")[["fila", "matriculas_ativas_em_junho"]].sum(min_count=1)
    saida = pd.DataFrame({
        "ano": creche.index,
        "fila": (creche["fila"] / 1000).round(1).values,
        "matriculas": (creche["matriculas_ativas_em_junho"] / 1000).round(1).values,
    })
    saida.to_csv(PASTA / "c5.csv", index=False, encoding="utf-8", na_rep="nan")
    return f"fila {int(creche['fila'].iloc[0])} -> {int(creche['fila'].iloc[-1])}"


def c6(pasta: Path) -> str:
    """Fila de creche por mil matrículas de creche e taxa de abandono no fundamental, por DRE, no ano mais recente."""
    df = _ler(pasta, "c6_drill_across_desfecho_fila_dre")
    ano = df["ano"].max()
    df = df[(df["ano"] == ano) & df["dre"].isin(NOMES_DRE.keys())].sort_values("fila_por_mil_matriculas_creche")
    _gravar(pd.DataFrame({
        "rotulo": df["dre"].map(NOMES_DRE),
        "filapormil": df["fila_por_mil_matriculas_creche"],
        "abandono": (100 * df["taxa_abandono_fundamental"]).round(2),
    }), "c6")
    return f"ano {ano}"


def c7(pasta: Path) -> str:
    """Matrículas de 0 a 4 anos por 100 crianças residentes e fila por mil crianças, por distrito (Censo 2022)."""
    df = _ler(pasta, "c7_drill_across_populacao_matricula_fila")
    pontos = pd.DataFrame({"cobertura": df["matriculas_por_100_criancas"], "filapormil": df["fila_por_mil_criancas"]})
    _gravar(pontos, "c7")
    # nome só nos três de maior fila por mil, que ficam isolados no alto do gráfico; os de menor
    # cobertura se amontoam no canto e são citados na legenda da figura
    rot = df.nlargest(3, "fila_por_mil_criancas")
    _gravar(pd.DataFrame({"cobertura": rot["matriculas_por_100_criancas"], "filapormil": rot["fila_por_mil_criancas"],
                          "rotulo": rot["distrito"].map(NOMES_DISTRITO)}), "c7-rotulos")
    return f"{len(df)} distritos; rotulados: {sorted(rot['distrito'])}"


def c8(pasta: Path) -> str:
    """Alunos por turma de creche em 30 de junho, por DRE, em 2019 e no ano mais recente."""
    df = _ler(pasta, "c8_drill_down_ocupacao_turmas")
    creche = df[(df["etapa"] == "CRECHE") & (df["nivel"] == "DRE")]
    anos = sorted(creche["ano"].unique())
    tab = creche.pivot_table(index="dre", columns="ano", values="alunos_por_turma").sort_values(anos[-1])
    _gravar(pd.DataFrame({"rotulo": tab.index.map(NOMES_DRE), "inicio": tab[anos[0]].values,
                          "fim": tab[anos[-1]].values}), "c8")
    # média do município por etapa no ano mais recente, para o painel da esquerda
    nomes = {"CRECHE": "Creche", "PRE-ESCOLA": "Pré-escola",
             "ENSINO FUNDAMENTAL - ANOS INICIAIS": "Fund. Anos Iniciais",
             "ENSINO FUNDAMENTAL - ANOS FINAIS": "Fund. Anos Finais"}
    mun = df[(df["nivel"] == "MUNICIPIO") & (df["ano"] == anos[-1])].set_index("etapa")["alunos_por_turma"]
    _gravar(pd.DataFrame({"rotulo": list(nomes.values()), "media": [mun[e] for e in nomes]}), "c8-etapas")
    municipio = df[(df["etapa"] == "CRECHE") & (df["nivel"] == "MUNICIPIO")].set_index("ano")["alunos_por_turma"]
    return "município: " + ", ".join(f"{a}: {municipio[a]}" for a in anos)


def main(argv: list[str] | None = None) -> None:
    argv = sys.argv[1:] if argv is None else argv
    pasta = Path(argv[0]) if argv else CONSULTAS
    for gerar in (c1, c2, c3, c4, c5, c6, c7, c8):
        print(f"{gerar.__name__}: {gerar(pasta)}")


if __name__ == "__main__":
    main()
