# Roteiro de apresentação

A exposição principal tem duração estimada de **13 min 40 s**. Reserve os slides 14 a 19 para perguntas. Para uma versão de cerca de 10 minutos, reduza a descrição do BPMN, da arquitetura conceitual e dos dados secundários. Os nomes e a data na capa devem ser confirmados pelo grupo.

## 01. Identificação (0 min 35 s)

- **Objetivo** · Apresentar a questão do dimensionamento
- **Fala sugerida** · Este trabalho acompanha um pedido de lancheria da plataforma à entrega. Queremos entender o que acontece com o atendimento quando o volume cresce, mantendo ou ajustando a equipe.
- **Destacar** · Nome do processo e contexto da UFN.
- **Cuidado** · O estudo tem caráter acadêmico. Os nomes e a data devem ser preenchidos assim que o grupo confirmar.
- **Transição** · Comecemos pelo caminho que o pedido percorre.
- **Fonte** · Enunciado da avaliação, p. 1. relatório, p. 1.

## 02. Contextualização e problema (0 min 50 s)

- **Objetivo** · Situar a pergunta de pesquisa
- **Fala sugerida** · A plataforma recebe o pedido e verifica a autorização. A lancheria decide se vai aceitá-lo, depois o pedido segue para produção e entrega. O aumento das chegadas pode sobrecarregar etapas que dependem de pessoas e gerar filas.
- **Destacar** · O fluxo reúne atendimento, cozinha e entrega.
- **Cuidado** · As premissas são estimativas e falta confirmação da operação real.
- **Transição** · Essa pergunta orientou quatro objetivos.
- **Fonte** · Relatório, p. 1.

## 03. Objetivos (0 min 40 s)

- **Objetivo** · Relacionar modelagem, experimento e decisão
- **Fala sugerida** · Primeiro representamos o processo e separamos as responsabilidades. Depois comparamos cenários com uma alteração por vez. Isso permite localizar a restrição e avaliar o efeito do reforço na cozinha.
- **Destacar** · Modelar, simular, diagnosticar e avaliar.
- **Cuidado** · A comparação identifica efeitos dentro do modelo simulado.
- **Transição** · Vejamos como o processo ficou dividido.
- **Fonte** · Relatório, p. 1.

## 04. BPMN revisado (1 min 20 s)

- **Objetivo** · Explicar as raias e a leitura do diagrama
- **Fala sugerida** · Acompanhe o pedido da esquerda para a direita e observe a passagem entre as cinco raias. Os eventos finais estão na raia Cliente. A cozinha tem quatro tarefas vinculadas ao mesmo tipo de recurso e a entrega reúne retirada, deslocamento e repasse.
- **Destacar** · Cinco raias, dois gateways e três finais. Há ampliações nos slides 14 e 15.
- **Cuidado** · A imagem é o BPMN nativo. A visão integra os papéis em um pool.
- **Transição** · A síntese do próximo slide facilita acompanhar os desvios.
- **Fonte** · BPMN original revisado, etapa 02. relatório, pp. 1 e 2.

## 05. Funcionamento do workflow (1 min 05 s)

- **Objetivo** · Distinguir o caminho produtivo dos encerramentos antecipados
- **Fala sugerida** · O primeiro gateway consulta a autorização. Se for inválida, a plataforma avisa e encerra. Se for válida, a lancheria avalia o pedido e escolhe entre aceitar ou recusar. Só o caminho aceito aciona cozinha e entrega. Pela premissa de pagamento, o aceite permite confirmar a autorização e a recusa permite liberá-la.
- **Destacar** · Pagamento inválido, pedido recusado e pedido entregue.
- **Cuidado** · Os gateways são exclusivos. O slide condensa o fluxo e suas decisões.
- **Transição** · Com o fluxo definido, vamos aos parâmetros da simulação.
- **Fonte** · Relatório, pp. 1 e 2. regras de negócio, etapa 02.

## 06. Metodologia (1 min 00 s)

- **Objetivo** · Explicar como o experimento foi executado
- **Fala sugerida** · Rodamos a análise de recursos no Bizagi por quatro horas simuladas. Cada cenário tem 30 replicações, totalizando 90 registros de processo recuperados da exportação definitiva. Mantivemos a semente 7. O teto de 200 instâncias não é o volume observado.
- **Destacar** · 3 cenários, 90 replicações, 4 horas e semente 7.
- **Cuidado** · As médias dão peso igual a cada replicação. A independência estatística não foi estabelecida.
- **Transição** · Agora vamos isolar o que muda de um cenário para outro.
- **Fonte** · Relatório, p. 3. propriedades do pico, captura 04 da etapa 03.

## 07. Cenários simulados (1 min 05 s)

- **Objetivo** · Evidenciar os controles da comparação
- **Fala sugerida** · Normal e Pico mantêm a mesma equipe. O intervalo de chegada cai de dez para seis minutos. Pico e Otimizada têm a mesma cadência de chegadas e diferem só na quantidade de chapistas. A aceitação de 90% é condicional à autorização de 95%.
- **Destacar** · 10 e 6 minutos entre chegadas, 1 e 2 chapistas conforme o cenário.
- **Cuidado** · As probabilidades são premissas de roteamento. Os volumes efetivos dependem do horizonte e dos desfechos.
- **Transição** · Comparamos agora volume, estoque ao corte e tempo.
- **Fonte** · Relatório, Tabela 1. configuração BPSim, etapa 03.

## 08. Resultados das simulações (1 min 25 s)

- **Objetivo** · Interpretar os principais resultados dos três cenários
- **Fala sugerida** · Ao passar do Normal ao Pico, entram 41 pedidos no lugar de 25, mas o número entregue cai de 17,73 para 14,50. Ao fim do pico, 20,47 pedidos ainda estavam em andamento e 17,73 aguardavam na cozinha. Com o reforço, a espera média registrada no preparo caiu de 17,57 a zero.
- **Destacar** · O ciclo médio observado no Pico foi de 61,58 min, ante 28,36 min no Normal.
- **Cuidado** · O ciclo contém os três encerramentos. A fila na cozinha ao corte é parte do saldo em andamento e retrata apenas o fim do turno.
- **Transição** · A ocupação dos recursos ajuda a interpretar onde a fila se formou.
- **Fonte** · XLSX rodada-definitiva, abas Xis Comeu Morreu e Recursos. relatório, Tabela 3.

## 09. Gargalo da cozinha (1 min 15 s)

- **Objetivo** · Conectar ocupação, espera e acúmulo
- **Fala sugerida** · No pico, o chapista esteve ocupado em 96,86% do tempo disponível e a fila se concentrou na cozinha. Os entregadores tiveram baixa ocupação com a cozinha liberando menos pedidos. Após o reforço, chegaram a 78,16% de utilização conjunta e continuaram sem espera positiva registrada no cenário otimizado.
- **Destacar** · 96,86% do chapista no Pico e 78,16% dos entregadores na Otimizada.
- **Cuidado** · A identificação do gargalo combina ocupação, espera e fila. A utilização do Entregador, isoladamente, não comprova uma nova restrição.
- **Transição** · Com essa evidência, podemos comparar a alternativa com o próprio pico.
- **Fonte** · XLSX rodada-definitiva, aba Recursos. relatório, p. 6.

## 10. Proposta TO-BE (1 min 25 s)

- **Objetivo** · Demonstrar o efeito isolado do segundo chapista
- **Fala sugerida** · Nos dois cenários começam 41 pedidos. Ao passar de um a dois chapistas, entregamos em média mais 16 pedidos por turno, um aumento de 110,34%, e o ciclo médio dos concluídos cai 60,31%. Há 16 pedidos a menos em andamento no fim. É um ajuste de capacidade, possível com a mesma sequência BPMN.
- **Destacar** · 14,50 para 30,50 entregas e 61,58 para 24,44 min de ciclo.
- **Cuidado** · Os percentuais usam os dados antes do arredondamento. O ganho operacional não determina a viabilidade econômica.
- **Transição** · Como essa operação poderia ser apoiada por um sistema?
- **Fonte** · Relatório, pp. 6 e 7. comparação AS-IS/TO-BE. rodada-definitiva.xlsx.

## 11. Implementação conceitual (1 min 00 s)

- **Objetivo** · Explicar os componentes de apoio ao processo
- **Fala sugerida** · O cliente envia o pedido pela interface. Uma API consulta a autorização, registra os eventos no banco e expõe os dados necessários aos painéis de atendimento, produção e entrega. Perfis de acesso delimitam quem pode decidir ou mudar status. O histórico permite acompanhar tempo, fila e capacidade.
- **Destacar** · Interface, autorização, API, dados, painéis e monitoramento.
- **Cuidado** · É uma arquitetura conceitual. A avaliação feita no trabalho foi a do processo simulado.
- **Transição** · Antes de aplicar, precisamos considerar o que as premissas deixam em aberto.
- **Fonte** · Relatório, seção 7.

## 12. Limitações (1 min 00 s)

- **Objetivo** · Delimitar o alcance do experimento
- **Fala sugerida** · As chegadas foram fixas. Durações e probabilidades são estimativas. O turno é de quatro horas e o recurso de entrega volta a ficar livre ao final da entrega modelada. A lancheria precisaria medir o retorno e os custos para verificar se o ganho se mantém na prática.
- **Destacar** · Validar dados de campo, retorno e custos.
- **Cuidado** · O ciclo exclusivo das entregas, os indicadores de fila ao longo de toda a rodada e a independência das replicações ficaram sem confirmação.
- **Transição** · Podemos então concluir sobre o cenário testado e indicar a próxima ação de validação.
- **Fonte** · Relatório, p. 8.

## 13. Conclusão (1 min 00 s)

- **Objetivo** · Responder à pergunta de pesquisa
- **Fala sugerida** · No pico, manter a equipe agravou as esperas e concentrou pedidos na cozinha. Reforçar a cozinha elevou o volume entregue e reduziu o saldo ao término. Com mais trabalho chegando à entrega, vale monitorar esse setor e medir os retornos antes de uma adoção real.
- **Destacar** · O segundo chapista melhorou o desempenho dentro do cenário simulado.
- **Cuidado** · A viabilidade econômica e a aderência à operação real requerem estudos adicionais.
- **Transição** · Encerrar a exposição principal e abrir perguntas. Usar os slides de apoio conforme necessário.
- **Fonte** · Relatório, p. 8.

## 14. BPMN ampliado: pedido e pagamento (0 min 40 s, apoio)

- **Objetivo** · Detalhar o gateway de autorização
- **Fala sugerida** · Mostre o início com o cliente, o registro na plataforma e a verificação de autorização. O resultado inválido leva à comunicação e ao primeiro final.
- **Destacar** · Gateway exclusivo e encerramento inválido.
- **Cuidado** · É um recorte da imagem exportada. Consulte o slide 4 para a continuidade.
- **Transição** · Quando houver autorização, avance para o recorte de aceite.
- **Fonte** · PNG original da etapa 02, recortado sem alteração do desenho.

## 15. BPMN ampliado: aceite, cozinha e entrega (0 min 45 s, apoio)

- **Objetivo** · Detalhar a decisão da lancheria e o atendimento do pedido
- **Fala sugerida** · No recorte maior, mostre a análise, a recusa e as tarefas de cozinha. No recorte à direita, acompanhe o ramo de entrega até o cliente. O caminho inteiro está no slide 4.
- **Destacar** · Recusa, conferência, preparo, embalagem e retirada.
- **Cuidado** · Os pontos fora dos recortes fazem parte do BPMN integral.
- **Transição** · Retome as durações se a pergunta for sobre capacidade.
- **Fonte** · PNG original da etapa 02, recortado sem alteração do desenho.

## 16. Tempos das atividades e gateways (0 min 45 s, apoio)

- **Objetivo** · Responder sobre as premissas de duração e roteamento
- **Fala sugerida** · As tarefas humanas usam durações positivas estimadas. O tempo zero representa uma ação automática imediata na escala do modelo. Os 12 minutos da entrega mantêm uma unidade ocupada de forma agregada.
- **Destacar** · Preparo de 8 min e entrega de 12 min. Autorização 95% e aceite condicional 90%.
- **Cuidado** · Duração nominal não inclui fila e não é uma medição em campo.
- **Transição** · Relacionar as durações à capacidade teórica se necessário.
- **Fonte** · Premissas de simulação da etapa 02. relatório, Tabela 2.

## 17. Capacidade teórica e resultados adicionais (0 min 55 s, apoio)

- **Objetivo** · Distinguir aproximação analítica de observação simulada
- **Fala sugerida** · Um pedido aceito demanda 10,5 min de cozinha. Dividir a hora por esse valor dá 5,71 pedidos por chapista. No Pico, a carga esperada excede a capacidade nominal. A ocupação simulada chega perto de 100%, com excesso aparecendo na fila.
- **Destacar** · 149,63% de carga teórica e 96,86% de utilização observada no Pico.
- **Cuidado** · Carga nominal e tempo ocupado usam denominadores e interpretações diferentes.
- **Transição** · Retomar a evidência de execução se necessário.
- **Fonte** · Relatório, p. 6. análise crítica da etapa 03.

## 18. Evidências da rodada definitiva (0 min 35 s, apoio)

- **Objetivo** · Mostrar a seleção e a conclusão no Bizagi
- **Fala sugerida** · As duas capturas registram a seleção dos três cenários e a conclusão da rodada. O XLSX registra as 30 replicações por cenário.
- **Destacar** · Confirmação nativa de execução e exportação preservada.
- **Cuidado** · O tempo exibido na janela é o tempo de execução da análise no aplicativo.
- **Transição** · Indicar as referências e a localização dos dados originais.
- **Fonte** · Etapa 03, capturas 07 e 11.

## 19. Referências (0 min 20 s, apoio)

- **Objetivo** · Rastrear o enunciado, a notação, a ferramenta e as evidências
- **Fala sugerida** · A documentação da OMG e do Bizagi sustenta a notação e o método. A exportação definitiva sustenta os valores. O relatório organiza a análise e a bibliografia.
- **Destacar** · Fontes oficiais e exportação nativa.
- **Cuidado** · Os dados numéricos vêm da rodada definitiva e não das execuções exploratórias.
- **Transição** · Encerrar a consulta.
- **Fonte** · Relatório, Referências. OMG BPMN 2.0.2. Bizagi What if analysis.
