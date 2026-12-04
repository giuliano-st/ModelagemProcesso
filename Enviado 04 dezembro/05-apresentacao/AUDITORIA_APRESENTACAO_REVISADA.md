# Auditoria da apresentação revisada

Revisão de 4 de dezembro de 2026. A versão final reúne **15 slides principais, 6 complementares e roteiro de 13 min 50 s**. A base foi o PPTX recebido, importado a partir da cópia de segurança. Foram reaproveitados os padrões de composição, os scripts da etapa 05, as figuras autênticas e a estrutura conceitual do trabalho.

## Preservação e fontes

Antes da revisão, foram inventariados os SHA-256 dos 39 arquivos existentes na etapa 05. O PPTX e o PDF recebidos foram copiados integralmente para [backup-versao-anterior](backup-versao-anterior). Ao final, os 39 hashes ainda coincidem com o inventário. Foram verificados também 108 arquivos de referência, incluindo o BPM original, as etapas 01 a 04, o enunciado, os dados consolidados e a exportação nativa. A revisão utilizou a versão final .bpm e os parâmetros já documentados para comparação, sem reexecutar a simulação.

O PPTX e o PDF recebidos já identificavam Gustavo Anibele e Giuliano Trevisan. A renderização antiga da capa e a auditoria antiga ainda retratavam a fase anterior de preenchimento. Foram preservadas tal como recebidas. A capa revisada usa os nomes confirmados, com o professor Herysson Rodrigues Figueiredo, e omite a data de apresentação por falta de confirmação.

A conferência principal utilizou o [XLSX exportado pelo Bizagi](../03-simulacoes/resultados-originais/rodada-definitiva.xlsx), o [relatório acadêmico](../04-relatorio/Relatorio_Modelagem_Processos_Xis.pdf), o enunciado e os registros da [etapa 03](../03-simulacoes). As médias reproduzidas correspondem às 90 replicações únicas, com 30 por cenário. Os percentuais abaixo foram calculados antes de arredondar as médias.

## Conferência dos resultados

| Checagem | Resultado |
|---|---|
| Normal a Pico, pedidos iniciados | 25 para 41, aumento de 64%. |
| Normal a Pico, pedidos entregues | 532 para 435 no total de 30 replicações, redução de 18,23%. |
| Carga teórica da cozinha no Pico | 8,55 pedidos aceitos/h divididos por 60 ÷ 10,5 pedidos/h, igual a 149,625%, apresentado como 149,63%. |
| Ocupação simulada do chapista no Pico | 96,86%, com 17,73 pedidos aguardando na cozinha ao final. |
| Pico a Operação otimizada, entregas | 14,50 para 30,50 por turno, ou +16 e +110,34%. |
| Pico a Operação otimizada, ciclo médio das concluídas | 61,58 para 24,44 min, redução de 60,31%. |
| Pico a Operação otimizada, espera média no preparo | 17,57 para 0,00 min. |
| Pico a Operação otimizada, saldo em andamento | 20,47 para 4,47 pedidos por turno. |
| Utilização simulada da entrega na Operação otimizada | 78,16% para o conjunto de entregadores, com espera registrada igual a zero. |
| Exemplo de espera no preparo | Pico, replicação 30. Média de 16,8261 min e máxima de 43,25 min, extraídas da guia de processo do XLSX. |

A tabela completa do slide 16 foi cotejada célula por célula. O ciclo médio abrange os três desfechos. Os casos aguardando a cozinha ao término integram o saldo em andamento. A carga teórica estima a relação entre demanda e capacidade nominal. A utilização simulada é o percentual do tempo disponível efetivamente ocupado. O slide 14 e o roteiro preservam as limitações relativas à variabilidade, custos, retorno, horizonte, dados de campo e independência estatística.

## Evidências, edição e inspeção visual

O slide 4 usa a exportação do Bizagi com ajuste de margem. Os slides 5 e 6 usam recortes da mesma imagem. A continuidade do fluxo pode ser consultada no slide 4. Os rótulos pequenos da visão global foram tratados com ampliação nos dois slides seguintes. O slide 7 usa recorte autêntico da configuração. O slide 19 identifica a captura como Excel aberto sobre o arquivo nativo. O slide 20 separa a tela de utilização no Bizagi dos valores de espera extraídos do XLSX.

O PPTX foi aberto no PowerPoint e publicado em PDF. Inspecionei os 21 slides renderizados. Na segunda renderização, os slides 4, 7, 10, 12 e 13 foram reinspecionados. Os outros 16 mantiveram correspondência pixel a pixel com a primeira renderização. Foram verificados contraste, margens, alinhamentos, legibilidade, referências, ordem, numeração e fidelidade das evidências. O PDF e os PNGs finais têm correspondência com o conteúdo do PPTX. As 21 notas, cinco tabelas, dois gráficos com planilha incorporada e sete conectores vinculados da arquitetura foram conferidos estruturalmente. Use a planilha incorporada para editar dados dos gráficos no PowerPoint. O teste realizado verificou os valores e vínculos nos arquivos.

O enunciado e as referências de [análise de variações hipotéticas do Bizagi](https://help.bizagi.com/platform/en/what_if_analysis.htm) e de [BPMN 2.0.2 da OMG](https://www.omg.org/spec/BPMN/2.0.2/) aparecem no apoio. As URLs constam por extenso.

## Reprodução

1. Rode [preparar_revisao.py](scripts/preparar_revisao.py) para verificar as fontes, ler as 90 replicações e preparar os recortes.
2. Gere o PPTX com [gerar_apresentacao_revisada.mjs](scripts/gerar_apresentacao_revisada.mjs), passando um caminho intermediário. O script usa o PPTX preservado como base.
3. Execute [verificar_revisao.py](scripts/verificar_revisao.py) com os caminhos do intermediário e do PPTX final para preparar os metadados. Exporte o final a partir do PowerPoint.
4. Use Poppler a 108 dpi para atualizar `renderizacao-revisada/slide`. Rode o mesmo verificador sem argumentos para conferir o pacote e os arquivos preservados.
