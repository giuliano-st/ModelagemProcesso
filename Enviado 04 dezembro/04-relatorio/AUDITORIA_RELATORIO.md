# Auditoria do relatório

Conferência em 4 de dezembro de 2026. A redação foi fundamentada no [enunciado oficial](../Arquivos%20Avalia%C3%A7%C3%A3o%20III%20-%20SI%2002%20-%202025.pdf), nos documentos das etapas [01](../01-auditoria), [02](../02-modelagem) e [03](../03-simulacoes), no [XLSX nativo](../03-simulacoes/resultados-originais/rodada-definitiva.xlsx), nas [planilhas e CSVs](../03-simulacoes/dados-consolidados), nos [gráficos](../03-simulacoes/graficos), no [BPMN revisado](../02-modelagem/Xis_Comeu_Morreu_Modelagem_Revisada.png) e nas [evidências originais](../03-simulacoes/evidencias). Os resultados do corpo do relatório provêm da rodada definitiva. A saída interna anterior foi examinada para investigar a persistência e a semântica de campos.

## Preservação e divergência histórica

| Artefato | SHA-256 conferido na etapa 04 |
|---|---|
| BPM original | `A0523000C51D7ABE3B971D61900E92707637165DCE4B210CCD43AF5797AC0883` |
| BPM revisado atual, etapa 02 | `5FE81286B7AF344D5D52CE929E8B6DEC65889A00DDF3E73F056C79D5C4E294A9` |
| Cópia BPM para a simulação, etapa 03 | `5FE81286B7AF344D5D52CE929E8B6DEC65889A00DDF3E73F056C79D5C4E294A9` |
| XLSX nativo | `E1B85CC51CCC6B224619BF1573CB3DBA202AFC1D344CBF70D602C2BF9AC685D9` |

Os hashes correspondem aos registrados na etapa 03, antes e depois desta edição. O original coincide também com a cópia de segurança da etapa 01. A geração do relatório escreveu apenas em `04-relatorio`, com arquivos temporários de renderização fora das etapas anteriores.

A [validação da etapa 02](../02-modelagem/VALIDACAO_FINAL.md) registrou o SHA-256 `EB243E0CF2E4F68903EF8239DA2AA2A2AA2F6B1756DF82CC6493774361230022` quando o arquivo inspecionado não apresentava registros de resultado interno. O BPM recebido na etapa 03 já tinha o hash atual e continha três entradas em `BPSimDataResult.xml`, uma por cenário. Na conferência atual, os membros internos do BPM revisado e da cópia de simulação coincidem byte a byte, incluindo `BPSimData.xml` e `BPSimDataResult.xml`. A configuração presente corresponde à descrição anterior. O comparador estrutural encontrou somente as duas diferenças experimentais planejadas entre os cenários em `BPSimData.xml`.

A presença dos três resultados internos demonstra que os estados examinados nas etapas 02 e 03 eram diferentes. As entradas são compatíveis com a réplica 30 da nova exportação nos três cenários, porém a réplica 16 da Otimizada também coincide nos campos confrontados. O XML não identifica a réplica nem a data de gravação. A indisponibilidade do estado de hash `EB243E…` impediu um diff binário histórico e uma atribuição exclusiva da diferença de hash à persistência dos resultados. Sob o estado atual, nenhuma mudança de parâmetro ou de diagrama foi identificada entre o BPM revisado e a cópia da etapa 03. [Investigação anterior](../03-simulacoes/INVESTIGACAO_RESULTADOS_INTERNOS.md)

## Revisão visual e correspondência

O DOCX foi exportado pelo Word para PDF em qualidade padrão de impressão. As oito páginas foram rasterizadas a 125 dpi e inspecionadas. Depois do ajuste de redação, da retirada do filete decorativo e do espaçamento dos links, a segunda exportação manteve oito páginas. A comparação dos pixels confirmou que as páginas 2, 3, 5, 6 e 7 ficaram idênticas. As páginas 1, 4 e 8 foram reinspecionadas após as mudanças.

| Página | Item conferido |
|---|---|
| 1 | Identificação acadêmica, descrição em dois parágrafos e leitura do AS-IS. |
| 2 | BPMN em A4 paisagem, cinco raias e três eventos finais dentro da área útil. Rótulos pequenos podem ser ampliados no PDF. O PNG original de 3.280 × 2.398 px acompanha o material. |
| 3 | Tabelas de cenário e tempos completas, com suas fontes. |
| 4 | Tabela de resultados e gráfico de volume, com unidades e legenda. |
| 5 | Gráfico de filas e capturas reais de configuração e conclusão. Os campos menores podem ser ampliados, e os JPEGs originais acompanham o documento. |
| 6 | Comparações, hipóteses e contexto analítico, com variações em pontos percentuais onde aplicável. |
| 7 | Representação operacional e proposta de implementação conceitual. |
| 8 | Limitações, conclusão e referências, com dois links ativos. |

Paginação contínua, ausência de páginas vazias, tabelas completas, títulos, legendas e fontes na página correspondente. O script comparou o texto dos parágrafos e as células do DOCX com o texto extraído do PDF. As seis imagens incorporadas ao DOCX foram verificadas por hash. Os nomes dos integrantes e a data de entrega ficaram em campos de confirmação. A data registrada como elaboração foi 4 de dezembro de 2026.

## Reprodução

Execute [gerar_relatorio.py](scripts/gerar_relatorio.py) com Python e as bibliotecas python-docx, Pillow e openpyxl para montar o DOCX, copiar as figuras e gerar a comparação AS-IS/TO-BE. Exporte pelo Word em qualidade padrão de impressão. Execute [validar_relatorio.py](scripts/validar_relatorio.py) com pypdf para repetir as conferências. Os scripts usam caminhos relativos à estrutura do trabalho e não regravam os arquivos das etapas anteriores.
