# Auditoria da apresentação didática

Revisão concluída em 4 de dezembro de 2026. A exposição principal tem **23 slides e duração estimada de 14 min 21 s**. Os **cinco slides de apoio** atendem a pedidos de detalhamento. O roteiro e as notas servem para ensaio.

## Teste de autossuficiência

Na leitura independente do PDF final, consultei apenas o conteúdo visível dos slides principais. As 12 perguntas abaixo podem ser respondidas com esse conteúdo. A leitura não depende de tabelas de apoio, anotações do apresentador, relatório, roteiro ou acesso à planilha.

| Pergunta | Slides | Resposta encontrada no material projetado |
|---|---|---|
| 1. Que negócio foi escolhido e por quê? | 2 | Atendimento digital de pedidos de lancheria. O setor combina decisões automatizadas, trabalho humano e recursos compartilhados. |
| 2. Qual é o problema? | 3 | Investigar como mais chegadas afetam a equipe e qual aumento de capacidade pode melhorar o atendimento. |
| 3. O que é BPMN e como se lê? | 4 e 6 | A notação representa responsáveis, atividades, decisões e caminhos. A legenda associa evento, tarefa, gateway exclusivo, sequência e raia a suas funções. O AS-IS é a situação modelada de referência. |
| 4. Quem atua e o que faz? | 5, 7–9 | Cliente, plataforma, atendente, cozinha e entregador atuam em responsabilidades definidas ao longo do pedido. |
| 5. Quais decisões e desfechos existem? | 6–9 | Autorização e aceite são decisões exclusivas. O pedido pode acabar por pagamento inválido, recusa ou entrega. A confirmação e a liberação da autorização são regras conceituais. |
| 6. Como foi a simulação e o que é uma replicação? | 10 | O Bizagi reproduz chegadas, decisões e trabalho dos recursos. Cada replicação é uma execução computacional do cenário. Foram 30 por cenário, com quatro horas cada. |
| 7. Quais premissas e por que três cenários? | 10–12 | Há tempos, probabilidades e condições estimadas. Normal e Pico isolam a demanda. Pico e Otimizada isolam a capacidade da cozinha. |
| 8. O que significam os indicadores? | 13–16, 18–19 | Entregas são um tipo de conclusão. Em andamento inclui espera ou execução. A fila é contada no instante final. A espera de recurso é o tempo até sua disponibilidade. A utilização mede tempo ocupado sobre tempo disponível. O ciclo inclui esperas e os três desfechos concluídos. |
| 9. Por que a cozinha fica aquém da demanda de pico? | 14–16 | Esperam-se 8,55 pedidos aceitos/h para uma capacidade nominal de 5,71 pedidos/h. A carga teórica é 149,63%. A fila, a espera e a ocupação simuladas corroboram a restrição. |
| 10. Qual é o TO-BE e por que foi escolhido? | 16–17 | Aumentar de um para dois chapistas no pico, elevando a capacidade nominal para 11,43 pedidos/h com a mesma demanda e sequência BPMN. |
| 11. O que os resultados sustentam e o que fica em aberto? | 18–19, 21–22 | O reforço elevou as entregas em 110,34% e reduziu o ciclo médio das instâncias concluídas em 60,31%. Os resultados sustentam a melhoria operacional no modelo. A viabilidade financeira, o prazo exclusivo das entregas e os efeitos em campo permanecem em aberto. |
| 12. Como seria o sistema e quais são os limites? | 20–22 | Uma aplicação web coordena o fluxo pela API, relaciona pagamentos, painéis e banco e registra eventos. Tempos estimados, chegadas fixas, retorno ausente, horizonte, custos, indicadores e validação em campo delimitam a proposta. |

## Continuidade da exposição

A sequência começa pelo pedido e pela pergunta de capacidade. A notação é explicada antes da visão do AS-IS, seguida pelos dois gateways e pelas tarefas de produção e entrega. O Bizagi, as replicações e as regras do experimento antecedem os números. A operação normal ensina os indicadores que orientam a comparação com o pico. A diferença entre demanda e capacidade fundamenta a investigação, seguida pela evidência simulada de fila e espera. O TO-BE é definido antes de seus resultados. A análise acompanha o efeito sobre a entrega, e a implementação conceitual e as limitações antecedem a resposta final à pergunta do slide 3.

## Auditoria acadêmica e numérica

- O BPMN revisado contém cinco raias, 16 tarefas, quatro eventos, dois gateways e 21 fluxos de sequência. A vista geral e os recortes vêm da exportação do Bizagi. Comparei os recortes com os trechos do diagrama original e mantive suas conexões e rótulos.
- A releitura do XLSX nativo reproduziu 90 replicações únicas e as médias dos três cenários. A tabela de apoio e as três planilhas nativas dos gráficos foram conferidas com esses valores. Parâmetros, probabilidades e durações correspondem ao modelo e ao relatório.
- Do Normal ao Pico, os iniciados passaram de 25 a 41 (+64%). As entregas somadas nas 30 replicações passaram de 532 a 435 (−18,23%). A carga de 149,63% é teórica e usa a capacidade exata de 60 ÷ 10,5. A utilização simulada dos chapistas no Pico foi 96,86%.
- Com demanda de pico mantida, as entregas médias subiram de 14,50 para 30,50 (+110,34%) e o ciclo médio das concluídas passou de 61,58 para 24,44 min (−60,31%). As variações usam as médias antes de arredondar.
- As evidências dos slides 10, 27 e 28 são capturas existentes. O slide 27 identifica o Excel com sua exportação original. O slide 28 identifica 16,8261 e 43,25 min como espera média e máxima no Preparo, na replicação 30 do Pico. A média de 17,57 min pertence ao cenário completo.
- A planilha confirma 41 entradas no turno de quatro horas, com intervalos de seis minutos, compatíveis com chegadas nos limites do turno. As horas individuais não constam da exportação. O cálculo teórico usa a taxa nominal por hora.
- As limitações incluem representatividade, custo, retorno dos entregadores, quatro horas de horizonte, ciclo exclusivo de entregas, série temporal de filas e independência estatística. A data de apresentação continua sem confirmação.

As referências oficiais foram verificadas no [Bizagi Modeler](https://help.bizagi.com/platform/en/what_if_analysis.htm) e na [OMG](https://www.omg.org/spec/BPMN/2.0.2/). Enunciado, BPMN, relatório e dados do grupo permanecem identificados na apresentação.

## Revisão visual e integridade

Abri o PPTX no PowerPoint, exportei o PDF em qualidade padrão e inspecionei as 28 renderizações individuais. Na primeira rodada, a tabela da operação normal quebrou uma definição em duas linhas e uma faixa do slide de análise ultrapassou sua margem. Também ajustei a ampliação do aceite e a legibilidade de itens na arquitetura e nas limitações. Após reexportar, reinspecionei os slides 8, 12, 13, 16, 19, 20, 21 e 25. Os outros 20 permaneceram idênticos na comparação de pixels com a primeira rodada. O verificador confirmou as páginas 16:9, o texto do PPTX no PDF, as 28 notas, os três gráficos com XLSX incorporado e os 11 conectores ancorados nos esquemas.

O [manifesto SHA-256](scripts-didatica/sha256_fontes.json) comprova a preservação de **194 arquivos de referência**, incluindo o PPTX e o PDF da versão revisada, BPMN, relatório e o XLSX original. Os scripts foram separados em [scripts-didatica](scripts-didatica), os materiais visuais em [figuras-didatica](figuras-didatica) e as páginas em [renderizacao-didatica](renderizacao-didatica). Nenhuma simulação foi reexecutada.

## Reprodução

Execute `preparar.py` para ler a exportação e verificar as fontes. Execute `gerar.mjs` com Node e o módulo de apresentações configurado, informando um PPTX intermediário. Use `verificar.py` com os caminhos intermediário e final para configurar os metadados. Abra o final no PowerPoint e exporte em PDF. Rasterize o PDF com Poppler a 108 dpi para a pasta de renderizações. Execute `verificar.py` sem argumentos para repetir a auditoria do pacote. A opção `texto` extrai exclusivamente o conteúdo visível do PDF principal.
