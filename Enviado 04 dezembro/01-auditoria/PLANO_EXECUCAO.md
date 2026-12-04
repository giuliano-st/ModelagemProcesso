# Plano da próxima etapa

## 1. Validar o AS-IS e as premissas

1. Confirmar com o grupo e com uma fonte da lancheria o início e fim do fluxo, quem opera a plataforma, regras de aceite/recusa, pagamento e estorno, retirada e retorno do entregador. Registrar data, fonte e período observado. Usar estimativas justificadas onde a coleta não for viável.
2. Definir a unidade de análise (um pedido) e o período de chegada. Levantar clientes ou pedidos por turno, dias típicos e picos, taxas de aprovação e aceite, quantidades de pessoal, tempos de atendimento, preparo, embalagem, deslocamento e retorno. Registrar incerteza e distinguir tempo de atividade de espera.
3. Fixar a definição de caso entregue, recusado e em andamento no fechamento. Validar quais tarefas realmente podem ter duração zero e o número de entregadores. Escolher como tratar pedidos em curso no encerramento: medir o saldo ao corte ou estabelecer horizonte de processamento que permita completar o lote, descrevendo a regra adotada.

## 2. Preparar as configurações acadêmicas no Bizagi

1. Criar uma nova cópia de trabalho a partir do BPM preservado. Revisar nomenclatura, tipos de tarefa e condições dos gateways, conferindo correspondência com a operação. Usar o validador e revisar visualmente os três caminhos. Se houver redesenho de colaboração, conferir que o modelo utilizado para simular conserva as fronteiras e tempos de interesse.
2. Configurar **Base — AS-IS validado** com horizonte, cadência de chegada, limites, tempos, probabilidades e recursos respaldados na etapa anterior. Usar nível 3 para utilização e filas. Incluir calendário no nível 4 se os turnos e indisponibilidades forem relevantes. Custos são opcionais; quando incluídos, indicar fonte, unidade e escopo.
3. Duplicar a Base em **Alternativo — teste de capacidade**. Proposta inicial: avaliar a inclusão de um chapista adicional no pico, mantendo demanda, horizonte, rotas e demais parâmetros. O teste de 4 h mostrou maior utilização do chapista, com espera zero sob as premissas existentes. Se a validação da Base confirmar ausência de fila na produção, escolher uma alteração com mecanismo plausível e justificá-la. Uma alternativa de estresse, se usada, pode variar a demanda mantendo os demais fatores.
4. Manter uma tabela de parâmetros controlados e da única mudança do experimento principal. A configuração de 2 h desta auditoria serviu para verificar o software.

## 3. Rodar e conferir evidências

1. Usar **Visualização da simulação → Análise de variações hipotéticas**, selecionando Base e Alternativo. Se a comparação usar aleatoriedade, definir semente e replicações, documentando o procedimento. O fabricante sugere iniciar com 30 replicações na análise hipotética. Verificar estabilidade das medidas com o número escolhido. [Cenários no Bizagi](https://help.bizagi.com/platform/en/scenarios.htm)
2. Registrar versão do BPM, versão da ferramenta, data, nível, horizonte, semente, replicações e parâmetros de cada cenário. Conservar prints das propriedades e dos resultados por processo e recurso. Exportar XLSX quando o diálogo confirmar a gravação, além do PNG do modelo validado. Conferir o conteúdo e os nomes dos arquivos após a gravação.
3. Reconciliar entradas com finalizações e casos abertos. Separar entregas de cancelamentos. Comparar volume, tempo de ciclo (inclusive das entregas se houver recorte disponível), espera por recurso por atividade, utilização e saldo. As identidades de fluxo devem fechar antes de discutir diferenças. Comparar os mesmos períodos e condições de encerramento.

## 4. Consolidar a análise crítica e o TO-BE

Explicar onde aparecem filas ou atrasos, quais recursos concentram carga e se o tempo atende a um critério de serviço explicitado pelo grupo ou pela lancheria. Interpretar efeitos de demanda e capacidade com as limitações das premissas. Propor melhorias coerentes com o gargalo observado, explicitar a mudança, como seria implantada e qual indicador serviria para verificar o efeito. Montar o relatório e a apresentação com a descrição e justificativa, diagrama, premissas e evidências previstas no [enunciado auditado](REQUISITOS_PROFESSOR.md).
