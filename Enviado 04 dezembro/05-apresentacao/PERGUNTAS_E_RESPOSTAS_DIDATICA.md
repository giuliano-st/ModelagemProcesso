# Perguntas e respostas da apresentação didática

Respostas para a defesa oral. Consulte a seção correspondente do [relatório](../04-relatorio/Relatorio_Modelagem_Processos_Xis.pdf), o [dicionário de indicadores](../03-simulacoes/DICIONARIO_INDICADORES.md) e a [exportação definitiva](../03-simulacoes/resultados-originais/rodada-definitiva.xlsx).

## 1. Por que escolher pedidos e entregas de uma lancheria?

Porque a operação encadeia decisões digitais, trabalho da cozinha e capacidade logística. Esse encadeamento permite estudar o efeito da demanda em cada etapa. A representatividade de uma operação real permanece a validar.

## 2. Por que utilizar BPMN?

Para usar uma notação padronizada de tarefas, decisões e eventos. O mesmo modelo oferece uma base para documentar o processo e configurar a simulação no Bizagi.

## 3. Por que utilizar cinco raias em um pool?

Cliente, Plataforma, Atendente, Cozinha e Entregador têm responsabilidades distintas. O pool único oferece uma visão integrada de ponta a ponta para o estudo, sem pretensão de descrever toda a colaboração interorganizacional.

## 4. Qual é a função dos gateways exclusivos?

Cada decisão seleciona apenas uma saída. A primeira verifica pagamento autorizado. A segunda verifica aceite da lancheria entre os autorizados. Os três finais são pagamento inválido, pedido recusado e entrega.

## 5. Qual é a diferença entre AS-IS e TO-BE?

AS-IS representa o funcionamento de referência. TO-BE dimensiona dois chapistas no pico, mantendo o restante da equipe, as chegadas, os tempos e a sequência BPMN.

## 6. Por que simular três cenários?

Normal e Pico isolam a mudança de demanda. Pico e Otimizada isolam a capacidade da cozinha sob a mesma chegada de pedidos.

## 7. Por que usar 30 replicações?

A quantidade segue a recomendação da documentação do Bizagi para a análise de variações hipotéticas. A síntese usa médias por cenário e a semente 7 foi registrada para reprodução. A independência e a significância estatística não foram estabelecidas.

## 8. Como foram definidos os tempos?

São estimativas acadêmicas constantes, herdadas ou ajustadas na revisão. O preparo leva 8 min, a embalagem 2 min e a entrega agregada 12 min nominais. A Tabela 2 do relatório detalha todas as tarefas.

## 9. Por que diminuíram as entregas no pico?

A equipe permaneceu igual enquanto as chegadas passaram de 25 a 41. A cozinha liberou menos pedidos para os entregadores dentro das quatro horas e 17,73 pedidos em média ainda estavam em fila na cozinha ao corte.

## 10. Como foi identificado o gargalo?

No Pico, a utilização do chapista alcançou 96,86%. A espera média no preparo foi de 17,57 min e a fila de cozinha ao corte foi de 17,73 pedidos. O conjunto sustenta o diagnóstico.

## 11. Por que acrescentar um segundo chapista?

O reforço testou a restrição indicada pelas filas. Com as mesmas chegadas, o cenário passou de 14,50 a 30,50 entregas por turno e reduziu o ciclo médio dos casos concluídos em 60,31%.

## 12. Por que não foi testado um terceiro entregador?

O dimensionamento da cozinha era a mudança isolada do experimento. Na Otimizada, os dois entregadores chegaram a 78,16% de utilização conjunta e a espera registrada foi zero. Medir o retorno e testar capacidade adicional são extensões possíveis.

## 13. O ciclo médio equivale ao tempo médio exclusivo de entrega?

O ciclo divulgado considera todos os casos concluídos, incluindo pagamento inválido e recusa. O indicador exclusivo dos pedidos entregues ficou indisponível. Os 28,25 min do caminho entregue são o processamento nominal sem espera.

## 14. Por que ficaram pedidos em andamento?

O relógio corta a observação em quatro horas. Pedidos recentes podem estar em trabalho ou em fila. No cenário Otimizada ficaram 4,47 em andamento em média, com fila zero ao corte na cozinha e na entrega.

## 15. Qual o efeito de excluir o retorno dos entregadores?

O modelo libera a unidade no fim da entrega ao cliente. Incluir o deslocamento de retorno pode elevar a ocupação e reduzir a capacidade efetiva do recurso.

## 16. A melhoria é economicamente vantajosa?

A viabilidade econômica permanece indeterminada. O experimento avaliou volume, ocupação e tempos. A decisão real requer comparar o custo adicional do reforço com as receitas, o serviço esperado e as condições observadas em campo.

## 17. Como implementar o processo em um sistema?

Uma interface digital envia pedidos à API. A API integra autorização de pagamento e banco de dados, registra status e expõe painéis de atendimento, cozinha e entregas com acessos por função. Os eventos alimentam indicadores.

## 18. Quais são as limitações centrais?

Tempos e probabilidades estimados, chegadas fixas, quatro horas de horizonte, ausência de retorno e custos, representatividade sem comprovação e independência das replicações sem confirmação. A fila média temporal e o ciclo exclusivo da entrega também ficaram indisponíveis.

## 19. Por que 149,63% de carga teórica no Pico é compatível com 96,86% de ocupação?

A carga teórica divide demanda de trabalho pela capacidade nominal e pode superar 100%. A ocupação mede o tempo efetivamente ocupado em relação ao disponível e tem teto de 100%.

## 20. Como interpretar o aumento de 40,99 p.p. na utilização da entrega?

É a diferença absoluta entre as utilizações conjuntas do Pico e da Otimizada, calculada antes do arredondamento. A maior ocupação foi acompanhada de espera registrada igual a zero na Otimizada.

## 21. Como se chegou a 25 e 41 pedidos com limite de 200?

O limite é o teto configurado. As chegadas observadas são compatíveis com pedidos iniciados nos instantes zero e 240 min, com intervalos fixos de 10 ou 6 min, respectivamente.

## 22. É possível afirmar que o ciclo observado é aceitável para o negócio?

Seria preciso definir uma meta de atendimento e medir a operação real. A simulação sustenta a comparação relativa entre cenários nas premissas adotadas.

A recomendação de replicações está na [documentação oficial do Bizagi](https://help.bizagi.com/platform/en/what_if_analysis.htm). A notação está documentada na [especificação BPMN 2.0.2 da OMG](https://www.omg.org/spec/BPMN/2.0.2/).

## 23. Por que considerar a probabilidade de 85,5%?

A cozinha atende os pedidos autorizados e aceitos. Multiplicar 95% pela taxa condicional de aceite de 90% resulta em 85,5%. No pico há dez chegadas por hora, o que dá 8,55 pedidos aceitos esperados para a cozinha.

## 24. Como calcular 5,71 e 11,43 pedidos por hora?

As tarefas da cozinha somam 10,5 minutos por pedido aceito: 0,25 de conferência, 8 de preparo, 2 de embalagem e 0,25 de disponibilização. A capacidade nominal é 60 dividido por 10,5 para um chapista e 120 dividido por 10,5 para dois. O cálculo é teórico e aproxima a vazão em condições regulares.

## 25. De onde vêm os percentuais de 64% e 18,23%?

Os iniciados passaram de 25 para 41 por turno, alta de 64%. As entregas caíram de 532 para 435 somando 30 replicações por cenário. A redução relativa é (532 − 435) ÷ 532, ou 18,23%.

## 26. Como interpretar a espera mostrada no slide 28?

É um exemplo extraído da guia de processo da planilha nativa do Bizagi para a atividade Preparar pedido na replicação 30 do Pico. Compare essa observação individual com a média de 17,57 min calculada sobre as 30 replicações do cenário.

## 27. Onde os indicadores são explicados antes da comparação?

O slide 13 define pedidos iniciados, entregues, concluídos, em andamento, fila e utilização. Os slides 16 e 18 explicam espera por recurso e ciclo das instâncias concluídas. O slide 19 retoma o efeito dos desfechos para evitar uma leitura do ciclo como prazo exclusivo da entrega.

## 28. Por que as chegadas do pico somam 41 em quatro horas?

O intervalo nominal é de seis minutos, ou 10 chegadas por hora. Uma entrada no instante zero e outra no instante 240 são compatíveis com as 41 entradas no horizonte. A planilha confirma a contagem efetiva por execução e não traz a hora de cada chegada. Para a carga teórica, a taxa nominal continua sendo 10 por hora.
