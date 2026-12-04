# Revisão do modelo BPMN

**Xis Comeu Morreu · UFN · 3 de dezembro de 2026**

O modelo representa uma visão acadêmica integrada de ponta a ponta. Cada instância acompanha um pedido do início pelo cliente até a entrega ou um dos encerramentos sem entrega. O pool visível **Xis Comeu Morreu** contém Cliente, Plataforma, Atendente, Cozinha e Entregador. As raias distribuem responsabilidades nessa visão integrada. A validade dessa divisão como retrato da operação real continua pendente de confirmação. Uma eventual colaboração com participantes autônomos exigiria pools, mensagens e nova verificação da simulação.

| Elemento | Original | Revisado |
|---|---|---|
| Estrutura visível | 1 pool, 5 raias, 18 tarefas, 4 eventos, 2 XOR, 23 fluxos | 1 pool, 5 raias, 16 tarefas, 4 eventos, 2 XOR, 21 fluxos |
| Decisões de pagamento e aceite | Saídas Sim/Não, expressões vazias e finais de exceção homônimos | Condições descritivas nos conectores, sem expressão executável. Finais de exceção identificam a causa |
| Serviços e repasses | Tarefas de envio e recebimento conectadas por sequência no mesmo pool | Tarefas de serviço para ações automáticas, de usuário para ações em sistema e manuais para manuseio, entrega e recebimento físico |
| Pagamento | Verificar pagamento | Solicitar e verificar autorização do pagamento, com premissa de confirmação após aceite e liberação na recusa |
| Entrega | Retirada, deslocamento e entrega com pedidos independentes ao recurso | Uma tarefa manual de 12 min mantém uma unidade do recurso ocupada do início ao fim da entrega |
| Produção | Raia Xiseria | Raia Cozinha, com 8 min para preparo e 2 min para embalagem |
| Apresentação | Rótulos repetidos, ortografia inconsistente e conectores longos | Rótulos específicos, capitalização uniforme, finais com área de texto ampliada e fluxo da entrega simplificado |

Os fluxos de sequência progridem entre as raias porque todas são vistas funcionais do mesmo caso. Permanecem três caminhos terminais: pagamento inválido, pedido recusado e pedido entregue. As probabilidades dos gateways controlam o roteamento do motor, enquanto as condições em texto documentam a regra de negócio. O pool técnico interno invisível do arquivo original continua sem atividades.

## Responsabilidades

| Raia | Responsabilidade |
|---|---|
| Cliente | Iniciar o pedido, escolher itens, enviá-lo e receber a entrega física, quando houver |
| Plataforma | Registrar o pedido, solicitar e verificar autorização, informar falha ou encaminhar ao restaurante |
| Atendente | Consultar e analisar, enviar à cozinha se aceitar ou informar recusa |
| Cozinha | Conferir, preparar, embalar e disponibilizar para retirada |
| Entregador | Recolher, deslocar-se e repassar o pedido ao cliente |

A configuração e os resultados preliminares servem para testar o modelo. Os tempos e percentuais são estimativas acadêmicas, inclusive quando herdados do arquivo original. A qualificação do cenário “AS-IS” como situação observada depende de confirmação pelo grupo.

[Regras de negócio](REGRAS_DE_NEGOCIO.md) · [Tempos e recursos](PREMISSAS_SIMULACAO.md) · [Registro de alterações](REGISTRO_ALTERACOES.md)
