# Notebooks do ETL

Notebooks de **perfil de dados** (data profiling) das três fontes e de leitura dos resultados da carga. São somente
leitura: o ETL roda pela linha de comando (`python -m dw_sme ...`), e as garantias ficam nos testes e nas
verificações de qualidade.

| Notebook | Conteúdo |
|---|---|
| `01-perfil-microdado` | Microdados de Matrículas (SME): perfil das colunas, recursos no portal, pacotes, encoding, nomes de coluna, DRE, datas, idade, turno, série, desfecho e código da escola |
| `02-perfil-fila` | Demanda Registrada e Matrículas (SME): recursos, encoding, layouts das planilhas, notas do rodapé, consistência interna, distrito e cobertura temporal |
| `03-perfil-censo` | Censo 2022, Agregados por Setores (IBGE): temas, código do setor, valores suprimidos e distrito nas três fontes |
| `04-resultados` | Fontes, reconciliação entre as bases, volumes por etapa, tempos e status das verificações |

## Estrutura dos notebooks de perfil

1. **Ficha da fonte:** publicador, acesso, formato, granularidade, recorte, volume e tabelas de destino no DW.
2. **Principais achados:** cada problema encontrado, com impacto, tratamento no código (`src/dw_sme/`) e controle
   que o garante (verificação Q01 a Q14 ou teste).
3. **Seções de perfil:** a consulta sobre o dado publicado, seguida de **Achado** e **Tratamento**, com a função
   do pacote aplicada ao mesmo dado.

## Como usar

1. Rodar o pipeline: `python -m dw_sme tudo`. Os notebooks só leem o que ele grava em `data/`.
2. Abrir o notebook com o kernel do `.venv` do projeto e executar tudo. A seção que consulta o portal ou o IBGE
   precisa de internet.

`apoio.py` tem as funções de leitura usadas pelos notebooks; nada nele grava dados. Os notebooks passam no `ruff`
junto com o resto do repositório.

## Controles

- Testes com dados sintéticos: `python -m pytest`.
- Testes sobre o banco carregado com os dados reais (volumes da linha de base, verificações, membros "não
  informado"): `python -m pytest -m dados_reais`. São pulados quando `data/dw/dw_sme.duckdb` não existe.
- Verificações de qualidade Q01 a Q14: `python -m dw_sme verificar`, que grava `data/relatorios/qualidade.md`.
