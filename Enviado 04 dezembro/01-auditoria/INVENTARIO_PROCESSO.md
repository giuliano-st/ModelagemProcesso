# Inventário do processo

**Verificado na cópia e em `Diagram.xml`.** Único diagrama, aba **Diagrama 1**. Um pool visível **Xis Comeu Morreu**, com as raias abaixo, e um pool interno **Processo principal**, sem raias ou atividades registradas e com limite invisível. O processo visível contém 24 nós (18 tarefas, 4 eventos e 2 gateways XOR) e 23 fluxos de sequência. Sem fluxos de mensagem, eventos intermediários, subprocessos, objetos de dados ou associações registrados. A posição na raia foi conferida no desenho e pelas coordenadas do XPDL. Os IDs abreviados distinguem elementos homônimos.

| ID | Raia | Rótulo no BPM | Tipo |
|---|---|---|---|
| bf7d8394 | Cliente | Efetuar pedido | Início simples |
| 6358445f | Cliente | Escolher itens | Tarefa de usuário |
| 233b7357 | Cliente | Enviar Pedido | Tarefa de envio |
| 0f789084 | Plataforma | Receber Pedido | Tarefa de recebimento |
| 4ce17917 | Plataforma | Verificar pagamento | Tarefa de serviço |
| 72e6ea95 | Plataforma | Pagamento válido? | Exclusivo divergente |
| 420d8360 | Plataforma | Informar Cliente | Tarefa de envio |
| 86f5b7f9 | Cliente | Pedido encerrado | Fim simples, saída de pagamento inválido |
| ba6254d7 | Plataforma | Enviar Pedido ao Resaturante | Tarefa de envio |
| 580b3b8a | Atendente | Receber Pedido | Tarefa de recebimento |
| 4e98b526 | Atendente | Analisar pedido | Tarefa de usuário |
| a29f472f | Atendente | Aceitar pedido? | Exclusivo divergente |
| ba07d7e3 | Atendente | Informar Cliente | Tarefa de envio |
| abd2c1e5 | Cliente | Pedido encerrado | Fim simples, saída de recusa |
| 599bf318 | Atendente | Enviar para a Cozinha | Tarefa de envio |
| e8b12669 | Xiseria | Receber Pedido | Tarefa de recebimento |
| 1f4b37e7 | Xiseria | Preparar | Tarefa manual |
| ca38d260 | Xiseria | Embalar Pedido | Tarefa manual |
| 6524c746 | Xiseria | Jogar no entregador | Tarefa de envio |
| dc41eea0 | Entregador | Recolher pedido | Tarefa manual |
| 86d1c11a | Entregador | Dirigir-se ao Cliente | Tarefa de usuário |
| 7b8c00d3 | Entregador | Entregar Pedido | Tarefa manual |
| f90c6740 | Cliente | Receber Pedido | Tarefa de usuário |
| 025cadc6 | Cliente | Pedido Entregue | Fim simples, entrega concluída |

### Encadeamento completo dos 23 fluxos

- Entrada comum (5): iniciar → escolher itens → enviar pedido → plataforma recebe → verifica pagamento → gateway de pagamento.
- Pagamento inválido (2): gateway — Não → plataforma informa cliente → fim 86f5b7f9.
- Pagamento válido até decisão do atendente (4): gateway — Sim → plataforma envia ao restaurante → atendente recebe → analisa → gateway de aceite.
- Recusa (2): gateway de aceite — Não → atendente informa cliente → fim abd2c1e5.
- Aceite e entrega (10): gateway de aceite — Sim → enviar à cozinha → cozinha recebe → preparar → embalar → encaminhar ao entregador → recolher → dirigir-se ao cliente → entregar → cliente recebe → fim 025cadc6.

As quatro saídas condicionais possuem rótulos Sim/Não e expressão vazia no XPDL. As probabilidades estão nos parâmetros BPSim. A leitura do grafo identifica três caminhos terminais e nenhum retorno. Os papéis em `Participants.xml` são **Atendente** (analisa, aceita e informa), **Chapista** (prepara e embala) e **Entregador** (recolhe, transporta e entrega). As 18 listas XPDL `Performers` estão vazias. As alocações que o motor usa estão no BPSim e constam em [Parâmetros de simulação](PARAMETROS_SIMULACAO.md).

[Captura do diagrama no Bizagi](evidencias/01-diagrama-bizagi.jpg)
