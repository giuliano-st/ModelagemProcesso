# Análise comparativa das 90 replicações

A unidade é **uma replicação de quatro horas**. As células apresentam médias de 30 réplicas por cenário. Os desvios-padrão da tabela complementar são amostrais. Mínimos e máximos são extremos observados, e “pior espera” abaixo é o maior máximo nativo entre as 30 réplicas.

| Indicador | Normal | Pico | Otimizada |
|---|---:|---:|---:|
| Iniciadas | 25,00 | 41,00 | 41,00 |
| Concluídas | 21,50 | 20,53 | 36,53 |
| Entregues | 17,73 | 14,50 | 30,50 |
| Pagamento inválido | 1,17 | 2,07 | 2,07 |
| Recusadas | 2,60 | 3,97 | 3,97 |
| Em andamento no corte | 3,50 | 20,47 | 4,47 |
| Aguardando na cozinha no corte | 0,60 | 17,73 | 0,00 |
| Aguardando por entregador no corte | 0,00 | 0,00 | 0,00 |
| Conclusão sobre iniciadas | 86,00% | 50,08% | 89,11% |
| Entrega sobre iniciadas | 70,93% | 35,37% | 74,39% |
| Ciclo médio das concluídas (min) | 28,36 | 61,58 | 24,44 |
| Ciclo médio, ponderado pelas concluídas (min) | 28,25 | 60,32 | 24,44 |
| Processamento médio das concluídas (min) | 24,26 | 21,68 | 24,44 |
| Espera média em Conferir pedido na cozinha (min) | 1,15 | 19,95 | 0,00 |
| Espera média em Preparar pedido (min) | 0,79 | 17,57 | 0,00 |
| Pior espera observada em Preparar pedido (min) | 2,25 | 59,25 | 0,00 |
| Utilização Atendente | 14,54% | 24,12% | 24,12% |
| Utilização Chapista | 85,13% | 96,86% | 71,87% |
| Utilização Entregador | 45,33% | 37,18% | 78,16% |

**Proporções.** Normal entregou 532 de 750 e concluiu 645. Pico entregou 435 de 1.230 e concluiu 616. Otimizada entregou 915 de 1.230 e concluiu 1.096. As proporções combinadas coincidem com as médias dos percentuais por réplica, pois o denominador de chegadas é fixo dentro de cada cenário. O ciclo padrão da tabela dá peso igual a cada réplica. O ciclo ponderado multiplica o ciclo da réplica pelo número de concluídas, soma e divide pelo total de concluídas. [Proporções e pesos](dados-consolidados/proporcoes_ponderadas.csv)

| Comparação | Entregas por réplica | Proporção entregue | Em andamento | Ciclo médio concluído | Utilização dos entregadores |
|---|---:|---:|---:|---:|---:|
| Normal → Pico | −3,23 (−18,23%) | −35,57 p.p. | +16,97 (+484,76%) | +33,21 min (+117,11%) | −8,16 p.p. |
| Pico → Otimizada | +16,00 (+110,34%) | +39,02 p.p. | −16,00 (−78,18%) | −37,14 min (−60,31%) | +40,99 p.p. |
| Normal → Otimizada | +12,77 (+71,99%) | +3,46 p.p. | +0,97 (+27,62%) | −3,92 min (−13,83%) | +32,83 p.p. |

O Pico reduz tanto o número quanto a proporção de entregas. Sob a mesma demanda elevada, a Otimizada aumentou ambos e eliminou a fila positiva de cozinha nas métricas recuperadas. Em relação à Normal, a Otimizada teve mais pedidos abertos em termos absolutos, com maior proporção concluída e fila de cozinha ao corte igual a zero. A comparação de tempos se aplica às concluídas e é sensível ao conjunto de pedidos que chega a um final antes de 240 min.

Todas as medidas solicitadas de descrição (n, média, mediana, desvio-padrão amostral, mínimo e máximo) e deltas completos estão nas tabelas. Diferenças absolutas em percentuais usam pontos percentuais. O relativo fica em branco quando a média de referência é zero. [Estatísticas](dados-consolidados/estatisticas_descritivas.csv) · [Comparações](dados-consolidados/comparacao_cenarios.csv) · [Detalhe por atividade](dados-consolidados/atividades_por_replicacao.csv) · [Gráficos](graficos/)
