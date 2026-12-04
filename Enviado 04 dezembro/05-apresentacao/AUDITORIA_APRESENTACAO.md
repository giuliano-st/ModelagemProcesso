# Auditoria da apresentação

Validação concluída em 4 de dezembro de 2026. A apresentação tem **13 slides principais**, com roteiro de **13 min 40 s**, e **6 slides de apoio**. Separei implementação conceitual e limitações para preservar a legibilidade e deixar a conclusão no fim da exposição principal.

## Fontes e conferência numérica

A documentação das etapas 01 a 03, o enunciado, o relatório e suas verificações orientam o conteúdo. A fonte numérica é o [XLSX nativo da rodada definitiva](../03-simulacoes/resultados-originais/rodada-definitiva.xlsx), com 90 replicações únicas e 30 por cenário. A leitura do XLSX reproduziu as tabelas consolidadas. As configurações e os rótulos foram confrontados com o BPM revisado, os CSVs, a planilha consolidada, os gráficos da etapa 03 e as páginas 3 a 8 do [relatório](../04-relatorio/Relatorio_Modelagem_Processos_Xis.pdf). Os resultados técnicos anteriores ficaram fora da base quantitativa.

| Indicador | Normal | Pico | Otimizada |
|---|---:|---:|---:|
| Pedidos iniciados | 25,00 | 41,00 | 41,00 |
| Pedidos entregues | 17,73 | 14,50 | 30,50 |
| Em andamento ao corte | 3,50 | 20,47 | 4,47 |
| Em fila na cozinha ao corte | 0,60 | 17,73 | 0,00 |
| Ciclo médio dos casos concluídos | 28,36 min | 61,58 min | 24,44 min |
| Espera média no preparo | 0,79 min | 17,57 min | 0,00 min |
| Utilização do atendente | 14,54% | 24,12% | 24,12% |
| Utilização conjunta dos chapistas | 85,13% | 96,86% | 71,87% |
| Utilização conjunta dos entregadores | 45,33% | 37,18% | 78,16% |

Os ganhos do TO-BE foram calculados com os valores antes do arredondamento. Entre Pico e Otimizada, a diferença foi de **+16,00 entregas por turno (+110,34%)**, **−37,14 min no ciclo médio dos casos concluídos (−60,31%)**, **−16,00 pedidos em andamento** e **+40,99 p.p. na utilização conjunta dos entregadores**. O gráfico nativo usa frações percentuais com dados incorporados no próprio PPTX. A fila ao corte é estoque no fim do turno. O ciclo reúne entregas, recusas e pagamentos inválidos. A carga teórica do apoio tem fórmula e unidade distintas da ocupação simulada.

## Revisão visual e técnica

O PPTX abriu no Microsoft PowerPoint e foi usado para gerar o PDF. Inspecionei os 19 slides individualmente e reexportei o deck após os ajustes. As 19 imagens finais têm 1.440 × 810 px. A verificação comparou o texto editável de cada slide com o PDF, conferiu dimensões 16:9, notas do apresentador, quatro tabelas nativas, categorias e séries do gráfico, dados de seu XLSX incorporado e os dois links oficiais no último slide. O PDF mantém as páginas renderizadas pelo PowerPoint. Apenas os links do último slide foram restaurados como anotações, sem alteração da aparência. A editabilidade dos dados do gráfico foi verificada pela estrutura e pelo conteúdo do XLSX incorporado.

| Slides | Conferência visual |
|---|---|
| 01 a 03 | Hierarquia da capa, campos pendentes e leitura dos objetivos. A segunda linha de objetivos foi encurtada para remover sobreposição. |
| 04 e 05 | BPMN integral preservado. Os recortes dos apoios trazem rótulos ampliados. A síntese editável distingue os três desfechos. |
| 06 e 07 | Captura original, unidades, parâmetros e destaque das mudanças isoladas. |
| 08 e 09 | Valores, unidades, legenda e contraste. A distância entre rótulos do gráfico foi aumentada. |
| 10 | Representação AS-IS/TO-BE da etapa 04 preservada. Ajuste de espaço entre a imagem e os indicadores de destaque. |
| 11 a 13 | Arquitetura, limitações e conclusão em slides separados, com hierarquia consistente. |
| 14 e 15 | Segmentos ampliados da exportação nativa, com cortes declarados e sem alteração de elementos do BPMN. Os símbolos preservam as limitações visuais do desenho original. |
| 16 a 19 | Tempos, probabilidades, capacidade teórica, capturas originais e referências. |

As capturas do Bizagi, o BPMN integral e a imagem AS-IS/TO-BE foram copiados byte a byte das fontes. Os recortes do BPMN são ampliações para leitura. Os dados em tabelas, o gráfico, as sínteses de fluxo e a arquitetura permanecem como elementos editáveis do PowerPoint. Validei por SHA-256 **108 arquivos de referência**, incluindo o enunciado, o BPM original e as etapas 01 a 04. Os hashes anteriores do BPM original, do BPM revisado e do XLSX nativo foram preservados.

## Pendências acadêmicas

Preencher nomes confirmados e data de apresentação nos campos editáveis da capa. O requisito sobre uma operação real permanece condicionado à validação em campo. A extrapolação dos ganhos requer também avaliação de custos e medição do retorno dos entregadores.

## Reprodução

1. Execute [preparar_fontes.py](scripts/preparar_fontes.py) a partir da estrutura local do trabalho para repetir a leitura de fontes, o cálculo e a preparação de figuras.
2. Execute [gerar_apresentacao.mjs](scripts/gerar_apresentacao.mjs) com Node e o módulo de apresentações configurado. Informe um caminho de saída para o PPTX intermediário.
3. Execute [verificar_entrega.py](scripts/verificar_entrega.py) com o caminho do intermediário e do PPTX final para gravar metadados, referências e dados do gráfico. Exporte o PPTX pelo PowerPoint em PDF com um slide por página. O mesmo script pode receber os caminhos do PDF de entrada e do PDF final para restaurar os links.
4. Renderize o PDF com Poppler, a 108 dpi, em `renderizacao/slide`. Execute `verificar_entrega.py` sem argumentos para auditar a versão distribuída.

Referências externas conferidas no [Bizagi Modeler](https://help.bizagi.com/platform/en/what_if_analysis.htm) e na [especificação BPMN 2.0.2 da OMG](https://www.omg.org/spec/BPMN/2.0.2/).
