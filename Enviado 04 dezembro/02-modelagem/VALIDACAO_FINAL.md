# Validação final

**3 de dezembro de 2026 · Bizagi Modeler 4.3.0.008 · teste técnico**

## Preservação e persistência

| Checagem | Resultado |
|---|---|
| SHA-256 do BPM original antes da cópia | `A0523000C51D7ABE3B971D61900E92707637165DCE4B210CCD43AF5797AC0883` |
| SHA-256 do BPM original após operações | `A0523000C51D7ABE3B971D61900E92707637165DCE4B210CCD43AF5797AC0883` |
| BPM revisado | Salvo pelo Bizagi. A cópia foi fechada e reaberta, e os três cenários voltaram a aparecer na seleção de análise |
| Diagrama revisado | Exportação PNG nativa de **3280 × 2398 px**, aberta para conferência visual |
| Validador BPMN | Após reabrir, o Bizagi informou validação sem erros, advertências ou sugestões |
| Estrutura | Verificadas 5 raias, 16 tarefas, 4 eventos, 2 gateways e 21 fluxos com endpoints existentes. Um início alcança exatamente três finais, sem ciclos |
| Simulação | Nível 3 persistido, 16 tempos e nove seleções de recursos por cenário. Disponibilidades, horizonte e probabilidades conferidos por leitura do arquivo salvo |
| Controle dos cenários | Comparação de todos os elementos BPSim e propriedades gerais. Base → Pico difere somente no intervalo de chegada. Pico → Otimizada difere somente na quantidade de chapistas. Nomes, IDs e descrições são metadados próprios de cada cenário |

[Diagrama no Bizagi após reabrir](evidencias/07-diagrama-reaberto.jpg) · [Validação nativa](evidencias/08-validacao-nativa.jpg) · [PNG](Xis_Comeu_Morreu_Modelagem_Revisada.png) · [Cenários reabertos](evidencias/10-cenarios-persistidos-selecao-teste.jpg)

## Caminhos conferidos

- **Pagamento inválido:** início → escolha e envio → registro → solicitação/verificação → “Não” → aviso → encerramento por pagamento inválido.
- **Recusa:** autorização válida → encaminhamento ao restaurante → consulta e análise → “Não” → informar recusa → pedido recusado pela lancheria.
- **Entrega:** autorização válida → aceite → encaminhamento à cozinha → conferência, preparo, embalagem e disponibilização → entrega agregada → cliente recebe → pedido entregue.

## Teste técnico de simulabilidade

- Os três cenários reabertos foram selecionados em **Análise de variações hipotéticas**. O Bizagi chegou à **replicação 30** da configuração otimizada e exibiu conclusão a 100%. O relatório mostrou linhas por replicação. Na amostra visível da operação normal, as replicações iniciaram **25 pedidos cada**, o que confirma nesse cenário a inclusão da chegada do instante final. As 41 chegadas para as outras duas configurações são a previsão do cronograma de 6 min com a mesma convenção.
- A grade de processo ficou temporariamente sem resposta ao renderizar a seleção completa de três cenários e 30 replicações. A grade voltou e exibiu o processo por replicação. Duas tentativas seguidas de acionar o exportador Excel a partir da grade de processo excederam o tempo do controle. Na segunda rodada, a guia Recursos abriu o seletor XLSX, mas a automação não conseguiu preencher o nome do arquivo. As rodadas ficaram documentadas com capturas, sem XLSX nesta etapa. [Seletor XLSX](evidencias/17-dialogo-exportacao-teste.jpg) A exportação do diagrama foi bem-sucedida.
- A reexecução dos três cenários na mesma ordem com semente 7 repetiu as sete primeiras utilizações visíveis do Atendente na operação normal. A comparação foi feita na região da tabela nas capturas, sem generalizar para a série completa. [Segunda rodada](evidencias/16-reexecucao-semente-7-por-replicacao.jpg)
- O arquivo revisado foi gravado antes das rodadas técnicas. O pacote persistido foi verificado sem registros de resultados preliminares. As capturas ficam disponíveis para revisão, com identificação de teste.

[Replicação concluída](evidencias/11-teste-replicacao-30-concluida.jpg) · [Conclusão do motor](evidencias/12-analise-concluida.jpg) · [Recursos por replicação](evidencias/13-teste-recursos-por-replicacao.jpg) · [Demora da grade](evidencias/14-grade-processo-sem-resposta.jpg) · [Processo por replicação](evidencias/15-teste-processo-por-replicacao.jpg)

## Avaliação de prontidão

O BPM está apto a rodar o experimento nativo com as estimativas definidas, e a leitura integral do PNG confirma os três caminhos e os rótulos dos finais. O desenho conserva os conectores longos entre raias e alguns marcadores de tipo ficam muito próximos dos rótulos de tarefa. Para a rodada acadêmica, a grade dos três cenários deve ser tratada como uma limitação da máquina local. Se necessário, rodar e exportar cada cenário separadamente usando o mesmo método e registrar essa ordem.

A evidência de um processo real, a representatividade das estimativas, a medição do retorno do entregador e a inferência sobre dependência entre replicações ainda dependem de validação. A expressão “Operação normal (AS-IS)” identifica a referência acadêmica inspirada no desenho original. [Premissas](PREMISSAS_SIMULACAO.md) · [Metodologia experimental](METODOLOGIA_EXPERIMENTAL.md)
