# Auditoria do modelo de pedidos e entregas

**UFN · Modelagem de Processos · 3 de dezembro de 2026**

A cópia do BPM abriu no Bizagi Modeler 4.3.0.008. O botão **Validar** informou que não havia erros, advertências ou sugestões. A inspeção confirma que o fluxo pode ser simulado no nível 3. A adequação do desenho à operação, o significado dos rótulos e as premissas de capacidade ainda exigem revisão. [Validação do Bizagi](evidencias/02-validacao-bizagi.jpg) · [Diagrama exportado](evidencias/Trabalho_Final_Modelagem_Xis.inspecao.png)

## Preservação e método

Antes de abrir o Bizagi, foram criadas uma cópia de segurança e uma cópia de inspeção. Ao encerrar o teste, o SHA-256 do original e das duas cópias persistidas era igual ao inicial: `A0523000C51D7ABE3B971D61900E92707637165DCE4B210CCD43AF5797AC0883`. Os cenários de teste foram criados em memória na sessão da cópia, encerrada sem gravar essas alterações. [Cópia de segurança](copias/Trabalho_Final_Modelagem_Xis.original.bpm)

O BPM é um ZIP com um `.diag` também compactado. `ModelInfo.xml` informa versão 4.3.0.008 e persistência 5. `Diagram.xml` armazena XPDL 2.2 e coordenadas do desenho. `Participants.xml` contém os papéis. `BPSimData.xml` guarda os parâmetros e `BPSimDataResult.xml` guarda uma saída anterior vinculada ao cenário. Esses arquivos foram lidos sem editar o BPM. Inventário e parâmetros foram cruzados por ID para distinguir tarefas e eventos homônimos. [Inventário](INVENTARIO_PROCESSO.md) · [Parâmetros](PARAMETROS_SIMULACAO.md)

## Constatações de modelagem e de negócio

| Prioridade | Constatação verificada | Validação ou proposta |
|---|---|---|
| Alta | Cliente, Plataforma e Entregador aparecem como raias do pool da lancheria. Há tarefas de envio/recebimento conectadas apenas por sequência. | Confirmar quais agentes são autônomos. Em eventual diagrama de colaboração, representar participantes independentes em pools e as comunicações entre eles por mensagem. Em um pool de simulação de ponta a ponta, explicitar a visão adotada e usar tipos de tarefa coerentes com o trabalho representado. Verificar o efeito no motor antes de redesenhar. |
| Alta | Os quatro ramos Sim/Não têm expressão vazia. “Verificar pagamento” ocorre sem passo explícito de escolher/efetuar o pagamento. Após pagamento válido, a recusa do restaurante encerra o pedido. | Documentar o que autoriza ou invalida o pagamento, o que o atendente verifica para aceitar e quando ocorrem aviso, estorno ou liberação de pré-autorização. Confirmar se o pagamento sucede dentro do aplicativo em uma etapa omitida do desenho. |
| Alta | A descrição do cenário indica um entregador, mas o recurso foi configurado com disponibilidade para dois. A retirada, o deslocamento e a entrega pedem recurso separadamente. | Validar a frota real e se o mesmo trabalhador permanece ocupado até a entrega ou o retorno ao ponto de retirada. Conferir como funciona a atribuição e se há entregas simultâneas. |
| Alta | Nove tarefas não têm tempo gravado. Uma delas ocupa Atendente em tempo zero no teste. A própria raia não aplica automaticamente um recurso às demais tarefas. | Distinguir transmissões instantâneas justificáveis de trabalho humano, espera ou transmissão com latência. Atribuir tempo e recurso de acordo com a prática observada. |
| Alta | O cenário combina limite de 200, horizonte de 4 h e chegadas fixas a cada 10 min. O teste gerou 25 instâncias. | Documentar volume esperado por turno e sua origem, variação de pico e regra de encerramento. Medir pedidos concluídos, entregues, recusados e abertos separadamente. |
| Média | Os dois finais “Pedido encerrado” e as duas tarefas “Informar Cliente” exibem rótulos iguais. Quatro tarefas diferentes se chamam “Receber Pedido”. | Usar nomes que expressem agente ou desfecho, como “Informar pagamento inválido”, “Informar recusa” e “Receber pedido na cozinha”. |
| Média | “Dirigir-se ao Cliente” é tarefa de usuário. “Jogar no entregador” é tarefa de envio e sucede à embalagem. | Se a atividade é física, usar “Deslocar-se até o cliente” como tarefa manual e distinguir “Disponibilizar pedido para retirada” de eventual notificação digital. Se há confirmação por aplicativo, representar o passo conforme o uso real. |
| Média | As duas recusas chegam a finais na raia Cliente logo após o envio de aviso. A entrega aparece em sequência com o recebimento do cliente. | Confirmar se há apenas envio ou também confirmação. Manter ambos os passos quando se tratam de trabalhos distintos. Se a confirmação é desnecessária, usar o desfecho que encerra o escopo. |
| Média | As descrições de atividades e expressões das condições vieram vazias. O diagrama não prevê falta de estoque explicitamente, indisponibilidade de entregador, falha de entrega ou novas tentativas. | Investigar a ocorrência, frequência e relevância dessas exceções com o grupo. Incluir somente as que integram o escopo real e afetam a análise. |
| Baixa | O diagrama é largo, com conectores verticais longos e rótulos pequenos no encaixe de tela. Na exportação de resolução integral, os fluxos permanecem legíveis. | Reorganizar o desenho para leitura em apresentação, separando visualmente os ramos e padronizando os rótulos. O pool técnico invisível não aparece na exportação. |

## Revisão de português e nomenclatura

- **“Enviar Pedido ao Resaturante” → “Enviar pedido ao restaurante”** corrige o erro ortográfico e uniformiza as maiúsculas.
- **“Jogar no entregador” → “Disponibilizar pedido para retirada”** ou **“Acionar entregador”**, conforme a ação observada. A escolha muda a semântica e o tipo de tarefa.
- **“Preparar” → “Preparar pedido”** e **“Enviar para a Cozinha” → “Enviar pedido à cozinha”** tornam o objeto explícito.
- **“Pedido Entregue” → “Pedido entregue”**. Padronizar também “Enviar pedido”, “Embalar pedido” e “Entregar pedido”.
- **“Aceitar pedido?” → “Pedido aceito?”** enuncia o resultado da decisão após a análise. Substituir os finais homônimos por **“Pedido encerrado por pagamento inválido”** e **“Pedido recusado pela lancheria”**, se esses forem os desfechos de fato.
- Usar **“Cozinha”** ou **“Produção”** na raia “Xiseria” se o objetivo for nomear a função interna. Confirmar com o grupo os nomes comerciais “Xis Comeu Morreu”, “Foodtruck” e a denominação do estabelecimento na descrição final.

## Conclusão técnica

A auditoria confirmou o motor nativo, a criação de cenário vazio, a duplicação, a edição de duração, a execução simples e comparativa pela análise de variações hipotéticas, as capturas autênticas, a exportação do diagrama em PNG e a exportação do resultado original em XLSX. O teste comparativo variou apenas o horizonte e serve como prova técnica. As próximas decisões metodológicas estão no [Plano de execução](PLANO_EXECUCAO.md).
