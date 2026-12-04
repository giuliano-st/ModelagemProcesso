# Metodologia experimental

## Perguntas e comparações

1. **Normal × Pico.** Qual é o efeito de reduzir o intervalo de chegada de 10 para 6 min, com capacidade constante?
2. **Pico × Otimizada.** Qual é o efeito de passar de um para dois chapistas quando ambas as configurações recebem pedidos a cada 6 min?

Usar as mesmas quatro horas e regra de encerramento, as mesmas durações, probabilidades, tipos de tarefa e recursos não experimentais. O experimento representa um turno de duração finita com o sistema inicialmente vazio. Pedidos ainda em curso no corte devem aparecer como saldo. A comparação do tempo médio entre casos concluídos pode ser afetada pela diferença no número de abertos e pela composição de recusas e entregas. [Configuração de cenários](CONFIGURACAO_CENARIOS.md)

## Replicações e semente

O BPM persiste **30 replicações** e **Seed 7** em todos os cenários. O número 7 foi escolhido como valor fixo, simples de registrar e reproduzir. A documentação do Bizagi orienta usar **Análise de variações hipotéticas** para aplicar as replicações, inclusive quando se seleciona só um cenário. No teste local, o motor atingiu a replicação 30 e a guia Recursos apresentou linhas identificadas por cenário e replicação, com valores que variam entre replicações. [Cenários no Bizagi](https://help.bizagi.com/platform/en/scenarios.htm) · [Replicação 30 na interface](evidencias/11-teste-replicacao-30-concluida.jpg) · [Resultados por replicação](evidencias/13-teste-recursos-por-replicacao.jpg)

Uma semente igual permite registrar a mesma configuração inicial em todos os cenários. O número igual no campo Seed não comprova pareamento dos sorteios entre cenários: a sequência de eventos e o consumo de números aleatórios podem mudar com a demanda, capacidade ou ordem de execução. Tampouco se pode inferir independência estatística apenas da variação entre linhas. Comparações inferenciais com pareamento dependem da verificação do comportamento efetivo. Para a execução acadêmica, registrar versão do Bizagi, hash do modelo, ordem dos cenários e semente, e conferir a reprodução das séries completas antes de usar inferência pareada. A reexecução técnica local dos três cenários na mesma ordem, com a semente 7, reproduziu exatamente as sete primeiras utilizações exibidas do Atendente na operação normal. O teste verificou a amostra visível, com a precisão exibida, e deixa em aberto o comportamento da sequência completa e o efeito de trocar a semente. [Captura da reexecução](evidencias/16-reexecucao-semente-7-por-replicacao.jpg)

## Resultados por rodada e resumo

Na tela de resultados desta versão, as guias mostraram métricas por cenário e número da replicação. Os valores de tempo médio e utilização apresentados em cada linha são daquela rodada. Não foi identificado um resumo estatístico único das 30 repetições na visualização inspecionada.

- Conservar a chave **cenário × replicação** e os dados originais do Bizagi. Se a interface ficar lenta ao renderizar o relatório dos três cenários, executar **um por vez**, com o mesmo conjunto de parâmetros e o mesmo método para todos. Preservar as exportações originais em arquivos separados e reunir as tabelas depois de confirmar a semântica de cada linha.
- Para cada rodada, registrar iniciados, concluídos, entregues, encerrados por pagamento inválido e recusados pela lancheria. Conferir que as conclusões correspondem aos três finais. Apurar abertos ao corte pela diferença entre iniciados e encerrados, quando a convenção de contagem for confirmada.
- Reportar tempo de ciclo para casos concluídos, incluindo o mix de desfechos, e tempo apenas de entregas se houver uma medida separada. Reportar espera por recurso por tarefa e utilização por recurso. Informar a unidade, o denominador, os pedidos aguardando e a regra de corte.
- Para cada indicador, resumir as 30 observações de rodada por média ou mediana e uma medida de dispersão. Para proporções, distinguir média das proporções por rodada de uma proporção combinada ponderada por contagem. Para tempo médio agregado, especificar se cada rodada ou cada pedido tem o mesmo peso.
- Comparar Normal × Pico e Pico × Otimizada em unidades originais e, quando o denominador for diferente de zero, em variação relativa. Para utilização, usar pontos percentuais para a diferença absoluta. Descrever os resultados como sensibilidade às estimativas. Caso se avaliem intervalos de confiança, justificar antes a estrutura de dependência e a unidade de análise.
- O fabricante descreve replicações como execuções do mesmo cenário com variação no fluxo aleatório. A existência de 30 réplicas, por si só, não estabelece representatividade dos tempos e probabilidades. Os testes técnicos desta etapa verificam o funcionamento, sem substituir a análise crítica acadêmica. [Metodologia de simulação do Bizagi](https://help.bizagi.com/docs/en/what_is_simulation.htm)
