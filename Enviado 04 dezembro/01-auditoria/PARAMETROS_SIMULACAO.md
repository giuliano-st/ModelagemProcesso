# Parâmetros e resultados de simulação

## Configuração verificada no BPM original

Um cenário **Cenário 1 - Foodtruck**, versão 1.0, nível **3 — Análise de recursos**. Horizonte 4 h, unidade min, moeda BRL. A interface mostra início vazio, Replicação 0 e Seed 0. O XML não define início, replicações ou semente explicitamente. Também não contém custos BPSim configurados, calendário de turnos ou distribuições de tempos. Os tempos informados são constantes. O evento **Efetuar pedido** tem intervalo fixo de **10 min** e limite de **200 instâncias**, sujeito ao horizonte de execução.

| Gateway | Sim | Não |
|---|---:|---:|
| Pagamento válido? | 95% | 5% |
| Aceitar pedido? | 90% | 10% |

A segunda probabilidade é condicional à chegada ao gateway de aceite. Os dois pares somam 100%. A justificativa empírica das probabilidades, dos tempos e da cadência de chegada não consta no material inspecionado.

| Raia | Tarefa | Tempo gravado | Recursos BPSim por instância |
|---|---|---:|---|
| Cliente | Escolher itens | 3 min | — |
| Cliente | Enviar Pedido | 30 s | — |
| Plataforma | Receber Pedido | Ausente | — |
| Plataforma | Verificar pagamento | 30 s | — |
| Plataforma | Informar Cliente | Ausente | — |
| Plataforma | Enviar Pedido ao Resaturante | Ausente | — |
| Atendente | Receber Pedido | Ausente | — |
| Atendente | Analisar pedido | 1 min | 1 Atendente |
| Atendente | Informar Cliente | Ausente | 1 Atendente |
| Atendente | Enviar para a Cozinha | Ausente | — |
| Xiseria | Receber Pedido | Ausente | — |
| Xiseria | Preparar | 8 min | 1 Chapista |
| Xiseria | Embalar Pedido | 2 min | 1 Chapista |
| Xiseria | Jogar no entregador | Ausente | — |
| Entregador | Recolher pedido | 1 min | 1 Entregador |
| Entregador | Dirigir-se ao Cliente | 10 min | 1 Entregador |
| Entregador | Entregar Pedido | 1 min | 1 Entregador |
| Cliente | Receber Pedido | Ausente | — |

O traço indica que não há seleção de recurso gravada. As nove tarefas com tempo ausente aparecem com duração zero no XLSX da execução técnica. As quantidades do cenário são **1 Atendente, 1 Chapista e 2 Entregadores**. O texto do cenário registra **1 Entregador**. A execução original usa **480 pessoa-minuto** de disponibilidade total de entregadores no XML histórico (2 × 240 minutos).

## Resultados anteriores encontrados

`BPSimDataResult.xml` já estava dentro do `.diag` original antes da abertura da cópia. Contém um registro para o ID do cenário Foodtruck, com XML interno de saídas do motor. Para o processo visível, constam **25 iniciadas, 22 concluídas, 3 em andamento, 20 entregues e 2 encerradas sem entrega** (uma por saída). O menor tempo foi **4 min**, o maior **27 min** e a média das concluídas **24,95 min**. Utilização de **9,58% Atendente, 89,58% Chapista e 51,04% Entregador**. O processo interno vazio não teve instâncias. Não há registro armazenado de um segundo cenário no BPM original.

## Execuções da auditoria

- Rodada original no Bizagi em nível 3. A planilha nativa foi aberta em leitura por XML e reproduz as contagens, a média e as utilizações do resultado histórico acima. As colunas de espera por recurso das tarefas têm zero nesta execução. Os custos exportados são zero. [XLSX original](evidencias/resultado-bizagi-original.xlsx)
- Comparação técnica do mesmo cenário (4 h) versus **Suposição - Cenário 1 - Foodtruck** (2 h), com os demais parâmetros herdados. O Bizagi registrou **25/22** instâncias iniciadas/concluídas na rodada de 4 h e **13/10** em 2 h. A menor contagem é coerente com a redução do horizonte; a duração foi escolhida para testar a edição e a execução, sem representar uma mudança operacional. [Comparação por processo](evidencias/14-comparacao-processo.jpg) · [Comparação por recurso](evidencias/13-comparacao-recursos.jpg)

## Interpretação e limites

- Com a primeira chegada em zero e espaçamento de 10 min, 25 chegadas em 4 h e 13 em 2 h são coerentes com inclusão do instante final. O limite de 200 não equivale a 200 chegadas no horizonte observado.
- A média do processo inclui saídas sem entrega. Os três casos abertos ao corte precisam ser tratados separadamente. Para avaliar serviço de entrega, comparar os tempos de pedidos entregues, além da média de todos os desfechos.
- A utilização do chapista foi a maior na execução de 4 h, com espera por recurso igual a zero. A combinação de cadência constante e 8 + 2 min de cozinha por pedido aceito ajuda a explicar o resultado. Sob demanda variável, essa relação pode mudar. A execução disponível não demonstra fila real.
- Confirmar capacidade de manter o mesmo entregador entre retirada e entrega, tempo de retorno, raio e variação de deslocamento, política de retirada e pedidos simultâneos. O BPSim solicita uma unidade em cada tarefa separadamente. Não há regra de continuidade do indivíduo registrada.
- Tratar tempo zero, percentuais e duração diária como premissas a revisar. O teste não estima desempenho real, incerteza estatística ou custo operacional.
