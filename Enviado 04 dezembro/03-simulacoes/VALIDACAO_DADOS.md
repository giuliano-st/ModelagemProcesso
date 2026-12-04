# Validação dos dados

Foram recuperadas **90 chaves únicas cenário × replicação**, 30 por cenário numeradas de 1 a 30. A planilha nativa tem 90 linhas de processo, 270 de finais, 1.440 de atividades e 270 de recursos. As junções foram por cenário e número da replicação, com nomes BPMN para identificar atividades, recursos e finais. Nenhuma linha foi estimada ou repetida para preencher lacunas. [Saída nativa](resultados-originais/rodada-definitiva.xlsx)

| Controle | Resultado |
|---|---|
| Iniciadas e conclusões | 25/41/41 iniciadas em todas as réplicas do respectivo cenário. O saldo aberto é a diferença ao corte |
| Desfechos | Concluídas = entregues + pagamento inválido + recusadas nas 90 |
| Contagens e tempos | Sem valores negativos nos indicadores utilizados. Mínimo ≤ média ≤ máximo nas linhas pertinentes |
| Utilização | 270 valores de 0% a 100%. O denominador agregado foi verificado no XML complementar |
| Tempo de ciclo e serviço | Ciclo médio das concluídas ≥ processamento médio calculado por desfecho, com tolerância numérica. Tempos nominais de 4, 5,75 e 28,25 min. |
| Estoque ao corte | A soma de iniciados sem terminar a tarefa e das filas inferidas nos trechos lineares reconciliou o saldo do processo nas 90 |
| Filas inferidas | A contagem do predecessor concluído menos inícios na atividade coincidiu com os campos XML para as quatro tarefas de cozinha e a entrega nas três correspondências de réplica 30 |
| Indicadores ambíguos | O total bruto de tempo do processo excede a soma de ciclos das concluídas. O dicionário registra o caso e o total não embasa as conclusões |

Os volumes de 25/41/41 são coerentes com as chegadas programadas nos instantes **0 e 240 min**, dentro da cadência regular de 10 ou 6 min. Excluir qualquer fronteira daria 24/40/40. A exportação fornece totais por réplica e não disponibiliza carimbos de tempo por pedido. O teto 200 ficou acima das chegadas em todos os cenários.

O script valida tempos e filas e produz as tabelas. As amplitudes são observadas nas 30 réplicas de cada cenário. O desvio-padrão amostral usa divisor **n − 1**, e as médias descritivas dão peso igual a cada réplica. A média ponderada dos ciclos usa o número de casos concluídos de cada réplica. [Script](scripts/analisar.py) · [Resultados por réplica](dados-consolidados/resultados_por_replicacao.csv) · [Dicionário](DICIONARIO_INDICADORES.md)
