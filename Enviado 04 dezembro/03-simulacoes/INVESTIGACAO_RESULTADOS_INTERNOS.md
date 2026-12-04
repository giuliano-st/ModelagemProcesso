# Investigação dos resultados internos

O SHA-256 documentado ao encerrar a etapa 02 era `EB243E0CF2E4F68903EF8239DA2AA2A2AA2F6B1756DF82CC6493774361230022`. O BPM revisado recebido nesta etapa tinha hash `5FE81286B7AF344D5D52CE929E8B6DEC65889A00DDF3E73F056C79D5C4E294A9`. Na cópia ainda idêntica ao recebido, o ZIP interno `.diag` continha três entradas `Result` em `BPSimDataResult.xml`, uma para cada ID de cenário. A diferença de hash resolve a aparente contradição entre as duas inspeções. Os bytes examinados são de estados diferentes. A autoria, o momento exato e a ação que gravou o segundo estado não foram identificados. [XML preexistente preservado](resultados-originais/preexistente-etapa-02.xml) · [Validação da etapa 02](../02-modelagem/VALIDACAO_FINAL.md)

## Correspondência com a exportação nova

| Campo da saída persistida | Normal | Pico | Otimizada |
|---|---:|---:|---:|
| Iniciadas / concluídas / entregues | 25 / 23 / 19 | 41 / 20 / 15 | 41 / 36 / 31 |
| Inválidos / recusados / em andamento | 1 / 3 / 2 | 2 / 3 / 21 | 2 / 3 / 5 |
| Espera média em Preparar pedido (min) | 0,6375 | 16,8261 | 0 |
| Espera máxima em Preparar pedido (min) | 2 | 43,25 | 0 |
| Réplicas do XLSX compatíveis após cruzamento | 30 | 30 | 16 e 30 |

O cruzamento verificou iniciadas, concluídas, mínimo, máximo, média, os três finais, as utilizações dos três recursos e as esperas média/máxima das 16 tarefas. O conjunto aponta para a **última réplica**, com correspondência única em dois cenários. Na Otimizada, as réplicas 16 e 30 coincidem nos campos cruzados. O XML contém `scenarioId` sem número da réplica ou marca temporal por registro. A interpretação mais sustentada é que cada entrada guarda o resultado de uma execução do cenário, compatível com a última réplica do What-if. Um teste que distinguisse rigorosamente o mecanismo exigiria salvar a cópia após execuções com resultados finais diferentes e comparar os XMLs. Nenhum desses registros foi tratado como média de 30.

A estrutura observada guarda **um resultado por cenário nessa versão recebida**. As 90 linhas foram recuperadas da sessão por meio do relatório XLSX nativo. Nos cinco membros do ZIP interno inspecionado não foi localizado um arquivo adicional com as séries completas. O XML complementa métricas e validações da saída persistida, como filas no tempo e valores brutos de ocupação. [XLSX novo](resultados-originais/rodada-definitiva.xlsx) · [Script de análise](scripts/analisar.py)

## Fila e ocupação no XML preexistente

Para `Preparar pedido`, a fila média temporal foi **0,0531 / 2,0792 / 0** e a fila máxima registrada **1 / 8 / 1**, na ordem Normal, Pico e Otimizada. Na Otimizada, o máximo 1 aparece mesmo com média temporal e espera em minutos iguais a zero, compatível com uma transição instantânea de fila. Esses valores retratam os três registros persistidos. Na réplica correspondente do Pico, a fila ao corte foi 5 na conferência, 7 no preparo, 1 na embalagem e 6 na disponibilização, somando 19 na cozinha. Esses estoques são independentes da média ou do máximo temporal.

Na Otimizada, o XML registra **353,5 pessoa-minuto ocupados / 480 disponíveis = 73,6458%**, coerente com o percentual arredondado da réplica 30 no XLSX. Isso confirma a natureza conjunta do uso do recurso Chapista quando há duas unidades. A ocupação de cada indivíduo não foi recuperada.
