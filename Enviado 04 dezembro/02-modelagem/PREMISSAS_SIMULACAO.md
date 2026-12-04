# Premissas de simulação

Uma instância representa um pedido. Os tempos de processamento são constantes. O cenário usa nível 3, unidade em minutos, horizonte de 4 h e capacidade nominal contínua. Custos, calendário, indisponibilidade planejada e distribuições empíricas ficaram fora do modelo. Os recursos de capacidade são Atendente, Chapista e Entregador. Ações automáticas assumem disponibilidade da plataforma. O cliente atua em seu próprio pedido, sem consumir um recurso compartilhado do estabelecimento.

| Raia | Tarefa revisada | Tipo BPMN | Antes | Depois | Recurso por execução | Justificativa |
|---|---|---|---:|---:|---|---|
| Cliente | Escolher itens | Usuário | 3 min | 3 min | — | Estimativa herdada |
| Cliente | Enviar pedido | Usuário | 30 s | 30 s | — | Estimativa herdada para confirmar envio |
| Plataforma | Registrar pedido na plataforma | Serviço | Ausente | 0 s | — | Registro automático imediato na escala da simulação |
| Plataforma | Solicitar e verificar autorização do pagamento | Serviço | 30 s | 30 s | — | Estimativa herdada para a resposta de autorização |
| Plataforma | Informar pagamento inválido | Serviço | Ausente | 0 s | — | Aviso automático sem espera modelada |
| Plataforma | Enviar pedido ao restaurante | Serviço | Ausente | 0 s | — | Encaminhamento automático sem espera modelada |
| Atendente | Consultar pedido recebido | Usuário | Ausente | 15 s | 1 Atendente | Estimativa nova para abrir o registro |
| Atendente | Analisar pedido | Usuário | 1 min | 1 min | 1 Atendente | Estimativa herdada |
| Atendente | Informar recusa ao cliente | Usuário | Ausente | 30 s | 1 Atendente | Estimativa nova para registrar/enviar uma resposta breve |
| Atendente | Enviar pedido à cozinha | Usuário | Ausente | 15 s | 1 Atendente | Estimativa nova para encaminhar o pedido aceito |
| Cozinha | Conferir pedido na cozinha | Usuário | Ausente | 15 s | 1 Chapista | Estimativa nova para ler o pedido encaminhado |
| Cozinha | Preparar pedido | Manual | 8 min | 8 min | 1 Chapista | Estimativa herdada |
| Cozinha | Embalar pedido | Manual | 2 min | 2 min | 1 Chapista | Estimativa herdada |
| Cozinha | Disponibilizar pedido para retirada | Manual | Ausente | 15 s | 1 Chapista | Estimativa nova para colocar a embalagem no ponto de retirada |
| Entregador | Realizar entrega ao cliente | Manual | 1 + 10 + 1 min em três tarefas | 12 min | 1 Entregador | Agregação das estimativas herdadas durante uma mesma ocupação |
| Cliente | Receber entrega | Manual | Ausente | 15 s | — | Estimativa nova de conferência após o repasse |

As nove tarefas originalmente sem duração receberam três zeros justificados para serviços automáticos e seis tempos positivos para trabalho humano. Quatro tarefas passaram a solicitar recurso compartilhado: consultar pedido, enviar à cozinha, conferir na cozinha e disponibilizar para retirada. A recusa já solicitava Atendente e agora tem duração explícita. As três seleções originais de Entregador deram lugar a uma única seleção de uma unidade durante 12 min.

A taxa de aceitação de 90% aplica-se aos pedidos que obtêm autorização, de modo que a chance teórica de entrar no caminho produtivo é **0,95 × 0,90 = 85,5%** sob as hipóteses de roteamento. Essa probabilidade é uma premissa, e o número efetivo de entregas concluídas também depende da capacidade e do corte em 4 h.
