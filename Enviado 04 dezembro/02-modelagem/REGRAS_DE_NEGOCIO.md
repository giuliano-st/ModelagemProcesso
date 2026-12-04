# Regras de negócio adotadas

As regras a seguir são premissas acadêmicas. O material disponível documenta o fluxo do grupo e seus parâmetros originais, sem evidência de entrevistas, observações, pagamentos reais ou medições.

## Pagamento

O cliente escolhe itens e confirma o envio. A plataforma registra o pedido e solicita uma autorização provisória. O gateway **Pagamento autorizado?** encaminha pelo “Sim” quando a autorização é válida (95% estimados). Pelo “Não”, a autorização foi negada ou não foi obtida (5% estimados). A plataforma informa o cliente e a instância termina por pagamento inválido.

Após uma autorização válida, a cobrança só é confirmada quando o atendente aceita o pedido. Se a lancheria recusa, a autorização provisória é liberada e o atendente informa o cliente. A confirmação e a liberação estão descritas nos ramos e ficam fora da cronometragem. O modelo considera uma única tentativa por pedido. Repetição de pagamento, estorno posterior, falha de captura e conciliação financeira ficam fora do escopo.

## Aceite e produção

**Pedido aceito?** é decidido após consulta e análise pelo atendente. A saída “Sim” representa a decisão de atender com as informações e a disponibilidade necessárias (90% estimados entre os autorizados). A saída “Não” representa recusa, por exemplo por indisponibilidade operacional (10% estimados entre os autorizados). Essas condições são descritivas. O BPSim usa probabilidades, sem expressões executáveis ou variáveis de negócio.

A cozinha confere o pedido aceito. Um chapista prepara e embala um pedido por vez, usando uma unidade por tarefa. São 8 min de preparo e 2 min de embalagem, além de duas estimativas curtas para conferência e disponibilização. A configuração libera a unidade ao fim de cada tarefa da cozinha. A mesma pessoa pode executar tarefas diferentes e sua identidade entre etapas fica fora da abstração.

## Entrega

Após a embalagem, um chapista disponibiliza fisicamente o pedido. Um entregador realiza retirada (1 min), deslocamento ao cliente (10 min) e repasse físico (1 min). O cliente assume a recepção e conferência. A configuração anterior fazia uma seleção BPSim por tarefa. No resultado original armazenado, o recurso teve 62 utilizações iniciadas para 21 retiradas iniciadas, compatível com aquisições por atividade. Esses dados sustentam a decisão de modelar ocupação contínua dentro da tarefa agregada e não identificam a pessoa alocada ao longo do percurso original.

Os **12 min terminam no repasse físico**. O retorno à lancheria, a distância variável, o agrupamento de pedidos, o trânsito e as falhas de entrega não foram modelados. A unidade se torna novamente disponível após o repasse no modelo. Se a retirada seguinte exigir voltar à origem, essa simplificação tende a superestimar a capacidade logística e antecipar a disponibilidade. Uma revisão futura deve medir separadamente o tempo até o cliente e a indisponibilidade até a próxima retirada.

[Parâmetros e resultados históricos da auditoria](../01-auditoria/PARAMETROS_SIMULACAO.md)
