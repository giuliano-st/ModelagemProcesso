# Registro de alterações

| Rótulo original | Rótulo revisado | Decisão |
|---|---|---|
| Efetuar pedido | Iniciar pedido | Evento inicial simples, no Cliente |
| Escolher itens | Escolher itens | Tarefa de usuário |
| Enviar Pedido (Cliente) | Enviar pedido | Tarefa de usuário: confirmar envio no aplicativo |
| Receber Pedido (Plataforma) | Registrar pedido na plataforma | Serviço automático |
| Verificar pagamento | Solicitar e verificar autorização do pagamento | Serviço e explicitação de autorização provisória |
| Pagamento válido? | Pagamento autorizado? | XOR com regra descrita nas saídas |
| Informar Cliente (pagamento) | Informar pagamento inválido | Serviço de aviso automático |
| Pedido encerrado (pagamento) | Pedido encerrado por pagamento inválido | Fim simples no Cliente |
| Enviar Pedido ao Resaturante | Enviar pedido ao restaurante | Ortografia, inicial minúscula e serviço de encaminhamento |
| Receber Pedido (Atendente) | Consultar pedido recebido | Tarefa de usuário |
| Analisar pedido | Analisar pedido | Tarefa de usuário |
| Aceitar pedido? | Pedido aceito? | Mantido o XOR, rótulo reflete o resultado da análise |
| Informar Cliente (recusa) | Informar recusa ao cliente | Tarefa de usuário |
| Pedido encerrado (recusa) | Pedido recusado pela lancheria | Fim simples no Cliente |
| Enviar para a Cozinha | Enviar pedido à cozinha | Tarefa de usuário |
| Receber Pedido (Xiseria) | Conferir pedido na cozinha | Tarefa de usuário |
| Preparar | Preparar pedido | Tarefa manual |
| Embalar Pedido | Embalar pedido | Tarefa manual |
| Jogar no entregador | Disponibilizar pedido para retirada | Tarefa manual, preparação física do repasse |
| Recolher pedido → Dirigir-se ao Cliente → Entregar Pedido | Realizar entrega ao cliente | Tarefa manual única com 1 + 10 + 1 min e 1 Entregador |
| Receber Pedido (Cliente) | Receber entrega | Tarefa manual, distingue o recebimento físico |
| Pedido Entregue | Pedido entregue | Fim simples no Cliente |
| Xiseria | Cozinha | Nome da função produtiva |

Os conectores eliminados ligavam somente as etapas internas da entrega agregada. O conector da Cozinha foi redirecionado à tarefa agregada e o conector final mantém a passagem ao Cliente. A documentação dos quatro ramos explicita os critérios conceituais. A topologia dos demais caminhos foi preservada e as caixas dos dois finais de exceção receberam mais espaço para texto.

Na cópia, a alteração do início e os campos de replicação e semente foram aplicados e salvos na interface. A revisão coordenada de rótulos, tipos, descrições, conexões e parâmetros da base foi aplicada em lote nos dados internos da cópia fechada. O pacote passou por teste de integridade e verificação de referências, seguido de abertura e validação no Bizagi. Os cenários de pico e otimizado foram duplicados na interface na ordem solicitada. O intervalo de 6 min e o segundo chapista também foram definidos e salvos no Bizagi. Um segundo ajuste em lote ampliou os rótulos cortados e detalhou a descrição da otimizada, sem alterar os parâmetros. Os resultados históricos foram retirados apenas da cópia revisada, pois pertenciam à configuração antiga. O BPM original e a cópia de segurança da etapa 01 continuam sendo a fonte dessas saídas. [Edição nativa do início](evidencias/01-edicao-nativa-evento.jpg) · [Configuração estatística na interface](evidencias/02-replicacoes-semente-nativas.jpg)
