# Conferência dos resultados

Foram recuperadas **90 replicações únicas**, 30 por cenário, com 270 linhas de desfechos, 270 registros de recursos e 1.440 registros de atividades. O [XLSX nativo](../03-simulacoes/resultados-originais/rodada-definitiva.xlsx) foi relido. Os cálculos de médias, medianas, desvios-padrão amostrais, extremos, diferenças, variações relativas e ponderações foram reproduzidos e cotejados com os cinco CSVs e com a [planilha consolidada](../03-simulacoes/dados-consolidados/resultados_consolidados.xlsx). Os cinco PNGs da etapa 03 foram regenerados em diretório temporário e coincidiram pixel a pixel com as versões preservadas. Os gráficos incorporados foram verificados também por hash.

## Principais indicadores

| Indicador | Normal | Pico | Otimizada |
|---|---:|---:|---:|
| Iniciados | 25,00 | 41,00 | 41,00 |
| Concluídos | 21,50 | 20,53 | 36,53 |
| Entregues | 17,73 | 14,50 | 30,50 |
| Entregues sobre iniciados | 70,93% | 35,37% | 74,39% |
| Em andamento ao corte | 3,50 | 20,47 | 4,47 |
| Aguardando na cozinha ao corte | 0,60 | 17,73 | 0,00 |
| Ciclo médio das concluídas | 28,36 min | 61,58 min | 24,44 min |
| Espera média no preparo | 0,79 min | 17,57 min | 0,00 min |
| Utilização do atendente | 14,54% | 24,12% | 24,12% |
| Utilização conjunta dos chapistas | 85,13% | 96,86% | 71,87% |
| Utilização conjunta dos entregadores | 45,33% | 37,18% | 78,16% |

A entrega acadêmica mantém as médias divulgadas na etapa 03. As diferenças são calculadas antes do arredondamento. Por exemplo, 78,16% menos 37,18% a partir dos números já arredondados daria 40,98 p.p. A diferença a partir dos valores originais é **40,99 p.p.**. A espera no preparo é a espera dos pedidos que chegaram a iniciar serviço no elemento, conforme o cruzamento documentado. O acúmulo ao corte também pode incluir pedidos que ainda aguardam esse início.

| Pico → Otimizada | Diferença absoluta | Variação relativa |
|---|---:|---:|
| Entregas por turno | +16,00 | +110,34% |
| Proporção de entregas | +39,02 p.p. | +110,34% |
| Ciclo médio das concluídas | −37,14 min | −60,31% |
| Pedidos em andamento ao corte | −16,00 | −78,18% |
| Pedidos na fila da cozinha ao corte | −17,73 | −100,00% |
| Espera média no preparo | −17,57 min | −100,00% |
| Utilização dos chapistas | −24,98 p.p. | −25,79% |
| Utilização dos entregadores | +40,99 p.p. | +110,26% |

## Denominadores e verificações

- As unidades de análise são as replicações em cada cenário. O ciclo médio da tabela usa peso igual por replicação. Ponderado pela quantidade de casos concluídos, dá 28,25, 60,32 e 24,44 min, respectivamente.
- O ciclo inclui os três caminhos concluídos e incorpora espera. O processamento é o tempo nominal dos caminhos concluídos. O ciclo exclusivo dos pedidos entregues ficou indisponível.
- A proporção usa os pedidos iniciados. Como as chegadas são fixas em cada cenário, as médias das proporções e as proporções combinadas coincidem. Os totais iniciados/concluídos/entregues são 750/645/532, 1.230/616/435 e 1.230/1.096/915.
- Em andamento = iniciados menos concluídos. Os casos concluídos reconciliam com os três eventos finais. A fila no corte usa as conclusões da tarefa imediatamente anterior menos os inícios de serviço na tarefa seguinte. O BPM recebido continha exemplos isolados de máximos e médias temporais de fila, insuficientes para a série das 30 replicações por cenário.
- A utilização tem como denominador o tempo disponível do conjunto de unidades do recurso. Com dois chapistas, o percentual da Otimizada se refere à capacidade conjunta. As cargas teóricas de demanda e produção são apresentadas como referência analítica.
- A leitura dos cenários confirmou nível 3, 4 horas, limite 200, probabilidades estimadas de 95% e 90% nos dois caminhos positivos, 30 replicações, semente 7, 16 tempos e nove alocações. Normal → Pico altera somente a chegada de 10 para 6 minutos. Pico → Otimizada altera somente de um para dois chapistas.
- As contagens de 25, 41 e 41 em todas as replicações são coerentes com a inclusão de chegadas nos instantes 0 e 240 min. A exportação utilizada não fornece horários individuais de chegada.
- A semântica dos campos internos e do XLSX segue o [dicionário de indicadores](../03-simulacoes/DICIONARIO_INDICADORES.md). As tabelas apresentam estatística descritiva, pois a independência e o pareamento das replicações permanecem sem confirmação.

[Validação reproduzível](scripts/validar_relatorio.py) · [Dados da etapa 03](../03-simulacoes/dados-consolidados)
