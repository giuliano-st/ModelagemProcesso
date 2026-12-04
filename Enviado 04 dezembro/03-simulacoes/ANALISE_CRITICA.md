# Análise crítica

## H1 · Operação normal e margem da cozinha

**Apoiada sob as premissas do modelo, com ressalva.** A cozinha apresentou 85,13% de uso, acima dos demais recursos. A espera média foi de 1,15 min na conferência e 0,79 min no preparo. A disponibilização teve 2,87 min de espera média e concentrou 55,35 min de espera total em média por turno. Restaram 3,50 pedidos em andamento, dos quais 0,60 aguardavam na cozinha no corte e, em média, 2,90 estavam em atividades já iniciadas. Há margem operacional limitada, com atrasos já visíveis. O experimento de quatro horas não estabelece equilíbrio de longo prazo nem um nível de serviço real.

## H2 · Pico com a mesma equipe

**Apoiada.** As chegadas subiram de 25 para 41 por turno. O chapista chegou a 96,86% de utilização, o ciclo médio passou de 28,36 para 61,58 min e as entregas caíram de 17,73 para 14,50. A fila de cozinha ao corte passou de 0,60 para 17,73 pedidos, dentro de um saldo total de 20,47. A maior espera média de tarefa foi **24,05 min** na disponibilização. A conferência teve **19,95 min** de espera média e o maior total de espera médio por turno entre as tarefas, **564,73 min**. O preparo teve **17,57 min** de espera média e espera extrema de **59,25 min**. As quatro tarefas da cozinha competem pelo mesmo chapista. A menor ocupação dos entregadores no Pico, 37,18%, é coerente com o menor volume liberado pela cozinha. O tempo de processamento médio dos concluídos cai com o maior peso relativo dos encerramentos curtos e com o corte que mantém casos produtivos no sistema.

## H3 · Segundo chapista no pico

**Apoiada para a melhora e para a mudança de pressão relativa.** A Otimizada manteve a chegada de 41 pedidos, elevou as entregas para 30,50 e reduziu o ciclo para 24,44 min entre concluídos. O uso agregado de chapista caiu para 71,87%, e as esperas nativas positivas da cozinha desapareceram nas 30 réplicas. Os entregadores passaram ao maior uso entre as três funções, **78,16%**, um aumento de 40,99 p.p. frente ao Pico. O relatório apresentou espera média e máxima de entrega iguais a zero nessa configuração e fila de entrega no corte igual a zero. O resultado mostra maior carga relativa na entrega. Um novo gargalo logístico com espera não foi observado nas condições simuladas.

Ainda ficaram 4,47 pedidos abertos na Otimizada, em média. A decomposição localizou 1,00 em tarefas do cliente, 1,67 na cozinha e 1,80 em entrega, com trabalho iniciado. Chegadas próximas ao limite explicam pedidos em andamento mesmo sem espera positiva. O estoque de fila no corte é uma medida diferente da duração de espera e do volume total aberto.

## Referência teórica de capacidade

| Cenário | Demanda aceita esperada (pedidos/h) | Capacidade nominal da cozinha (pedidos/h) | Carga teórica da cozinha | Utilização observada da cozinha |
|---|---:|---:|---:|---:|
| Normal | 5,13 | 5,71 | 89,78% | 85,13% |
| Pico | 8,55 | 5,71 | 149,63% | 96,86% |
| Otimizada | 8,55 | 11,43 | 74,81% | 71,87% |

As projeções vêm de 0,95 × 0,90 = 0,855, 1,5 min de atendente no caminho aceito, 10,5 min de cozinha e 12 min do entregador por pedido aceito. A carga de 149,63% expressa trabalho demandado acima da capacidade nominal. Na simulação a utilização é limitada a 100%, e a diferença aparece em filas. A fase inicial vazia, os pedidos recusados, a disponibilidade e os casos incompletos na fronteira ajudam a explicar diferenças entre cálculo nominal e ocupação no turno. Os dois entregadores têm capacidade nominal de 10 por hora. A carga esperada para 8,55/h correspondia a 85,5% dessa capacidade, antes de considerar o retorno. No Pico, a cozinha libera menos trabalho para entrega. Na Otimizada essa restrição diminui e a utilização logística sobe.

O cenário otimizado operou com baixa espera dentro das premissas e do horizonte observados. O grupo ainda precisa definir uma meta de atendimento e coletar tempos para julgar adequação ao negócio. O ciclo médio geral contém recusas e pagamentos inválidos, e as saídas nativas não oferecem ciclo exclusivo de entregas. [Comparação completa](ANALISE_COMPARATIVA.md) · [Limitações](LIMITACOES.md)
