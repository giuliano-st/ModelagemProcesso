# Índice de evidências

Os JPEG são capturas originais do Bizagi na sessão da etapa 03 e da visualização do XLSX que a exportação abriu no Excel. O XLSX foi produzido pela função **Exportar para Excel** do Bizagi e mantém o conteúdo original.

| Cenário | Conteúdo | Evidência |
|---|---|---|
| Todos | Diagrama revisado na cópia definitiva | [01-diagrama](evidencias/01-diagrama.jpg) |
| Todos | Lista dos três cenários, nível 3 | [02-cenarios-nivel-3](evidencias/02-cenarios-nivel-3.jpg) |
| Normal | Propriedades, 4 h, 30 replicações, Seed 7 | [03-normal-propriedades](evidencias/03-normal-propriedades.jpg) |
| Pico | Propriedades, 4 h, 30 replicações, Seed 7 | [04-pico-propriedades](evidencias/04-pico-propriedades.jpg) |
| Otimizada | Propriedades, 4 h, 30 replicações, Seed 7 | [05-otimizada-propriedades](evidencias/05-otimizada-propriedades.jpg) |
| Otimizada | Recursos, 1 Atendente, 2 Chapistas, 2 Entregadores | [06-otimizada-disponibilidade](evidencias/06-otimizada-disponibilidade.jpg) |
| Todos | Cenários selecionados para execução | [07-selecao-rodada-definitiva](evidencias/07-selecao-rodada-definitiva.jpg) |
| Normal | Progresso, replicação 30, 33% do conjunto | [08-progresso-1](evidencias/08-progresso-1.jpg) |
| Otimizada | Progresso, replicação 8, 76% do conjunto | [09-progresso-2](evidencias/09-progresso-2.jpg) |
| Otimizada | Replicação 30, 100% | [10-progresso-final](evidencias/10-progresso-final.jpg) |
| Todos | Confirmação nativa de conclusão em 13 s | [11-conclusao-motor](evidencias/11-conclusao-motor.jpg) |
| Normal | Linhas de utilização por replicação | [12-resultados-recursos](evidencias/12-resultados-recursos.jpg) |
| Todos | Seletor nativo de exportação XLSX | [13-exportacao-xlsx](evidencias/13-exportacao-xlsx.jpg) |
| Normal | Visualização da guia de processo no Excel, aberta automaticamente pelo Bizagi | [14-processo-no-xlsx-nativo](evidencias/14-processo-no-xlsx-nativo.jpg) |
| Todos | Resultados de processo, esperas e recursos das 90 réplicas | [Exportação XLSX original](resultados-originais/rodada-definitiva.xlsx) |
| Pico | Intervalo de 6 min, limite 200 | [Captura real da etapa 02](../02-modelagem/evidencias/04-pico-chegadas-6-min.jpg) |

## Cobertura visual

A execução conjunta avançou da Normal para a Otimizada entre duas capturas. A execução do Pico é comprovada pelas 30 chaves do cenário no XLSX e pela conclusão da rodada conjunta. O quadro de progresso específico do Pico não foi capturado. Os três intervalos e as três disponibilidades foram verificados no BPSim. A captura de intervalo indicada acima é da etapa 02. Os tempos de processo e espera estão na exportação íntegra de origem. O relatório nativo ficou sem resposta ao abrir a grade de processo após exportar, o que impediu capturas diretas adicionais dessa grade. [Registro de execução](EXECUCAO_SIMULACOES.md)
