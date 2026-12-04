# Execução das simulações definitivas

**4 de dezembro de 2026, horário de Brasília. Bizagi Modeler 4.3.0.008.**

A cópia `Xis_Comeu_Morreu_Simulacao_Definitiva.bpm` foi criada a partir do arquivo revisado recebido. As saídas foram produzidas na **Análise de variações hipotéticas**, com os três cenários selecionados na ordem Normal → Pico → Otimizada. O progresso registrou a 30ª réplica da Normal a 33% e a 30ª réplica da Otimizada a 100%. O Bizagi informou conclusão em 13 segundos. O XLSX resultante contém as réplicas 1 a 30 de cada cenário. [Seleção](evidencias/07-selecao-rodada-definitiva.jpg) · [Conclusão](evidencias/11-conclusao-motor.jpg) · [XLSX nativo](resultados-originais/rodada-definitiva.xlsx)

| Parâmetro | Normal | Pico | Otimizada |
|---|---:|---:|---:|
| Horizonte | 240 min | 240 min | 240 min |
| Intervalo constante | 10 min | 6 min | 6 min |
| Limite de instâncias | 200 | 200 | 200 |
| Atendentes | 1 | 1 | 1 |
| Chapistas | 1 | 1 | 2 |
| Entregadores | 2 | 2 | 2 |
| Autorização | 95% | 95% | 95% |
| Aceitação entre autorizados | 90% | 90% | 90% |
| Replicações recuperadas | 30 | 30 | 30 |
| Semente | 7 | 7 | 7 |
| Nível | 3 | 3 | 3 |

A leitura de BPSim confirmou 16 tempos e nove alocações iguais nos três cenários. O único parâmetro experimental de Normal → Pico é o intervalo. O único de Pico → Otimizada é a quantidade de chapistas. O modo de simulação não exigiu alterar a modelagem ou esses parâmetros. [Configuração da etapa 02](../02-modelagem/CONFIGURACAO_CENARIOS.md)

## Extração e integridade

A exportação foi acionada na guia **Recursos**, antes de tentar carregar a grade de processo. O seletor nativo foi navegado pelo Computer Use. Um marcador vazio preencheu o nome por seleção convencional e foi removido antes de concluir o salvamento. O sistema reteve uma indicação de existência em cache, então a ausência de arquivo no caminho foi verificada no sistema de arquivos antes de confirmar a gravação. O XLSX exportado foi preservado byte a byte e contém as guias **Recursos** e **Xis Comeu Morreu**. A grade de processo no Bizagi ficou temporariamente sem responder quando acionada depois da exportação. [Exportação](evidencias/13-exportacao-xlsx.jpg)

| Arquivo | SHA-256 no início e ao conferir a integridade |
|---|---|
| BPM original | `A0523000C51D7ABE3B971D61900E92707637165DCE4B210CCD43AF5797AC0883` |
| BPM revisado recebido | `5FE81286B7AF344D5D52CE929E8B6DEC65889A00DDF3E73F056C79D5C4E294A9` |
| Cópia definitiva, antes da execução | `5FE81286B7AF344D5D52CE929E8B6DEC65889A00DDF3E73F056C79D5C4E294A9` |
| XLSX nativo | `E1B85CC51CCC6B224619BF1573CB3DBA202AFC1D344CBF70D602C2BF9AC685D9` |

O relatório nativo é a fonte das 90 observações. O XML recebido foi arquivado separadamente e utilizado para verificar a semântica e a persistência. O fluxo de reprodução é rodar `scripts/analisar.py` com Python e openpyxl, `scripts/gerar_graficos.py` com Pillow e `scripts/consolidar_excel.mjs` com Node.js e o Artifact Tool do runtime. A execução e os cálculos do motor ocorreram no Bizagi. [Investigação dos registros internos](INVESTIGACAO_RESULTADOS_INTERNOS.md)

O BPM da etapa 03 permaneceu com o hash inicial. As simulações foram registradas no XLSX e as saídas preexistentes continuam no pacote da cópia, sem novas gravações do XML interno. Execute `scripts/verificar.py` para reconciliar o XLSX consolidado, os CSV, os hashes e as imagens.
