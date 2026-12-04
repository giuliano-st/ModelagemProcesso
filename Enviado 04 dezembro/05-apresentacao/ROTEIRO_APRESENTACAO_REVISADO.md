# Roteiro revisado

**Exposição principal de 13 min 50 s.** Slides 16 a 21 reservados para perguntas. Para encurtar a fala, reduza abertura e arquitetura, preservando o fluxo BPMN e a comparação entre Pico e Operação otimizada. Para responder sobre o ciclo, a fila ou os denominadores, consulte também as [perguntas e respostas revisadas](PERGUNTAS_E_RESPOSTAS_REVISADO.md).

## 01. Capa (0 min 20 s)

- **Objetivo** · Apresentar o trabalho e seus autores.
- **Fala e indicadores** · O estudo compara a capacidade de atendimento da Xis Comeu Morreu em condições diferentes de demanda.
- **Cuidado e resposta a perguntas** · A identificação foi confirmada pelo grupo. A data da apresentação permanece sem confirmação.
- **Transição** · A pergunta começa no caminho do pedido.
- **Fonte** · Enunciado da avaliação e relatório, p. 1.

## 02. Contextualização (0 min 45 s)

- **Objetivo** · Situar o percurso e a pergunta do estudo.
- **Fala e indicadores** · O cliente envia o pedido por uma plataforma. Depois da autorização e do aceite, a lancheria produz e entrega. Imagine a chegada de mais pedidos sem mudar a equipe. Em que etapa eles começam a esperar?
- **Cuidado e resposta a perguntas** · Trate o pico como hipótese acadêmica.
- **Transição** · Quatro objetivos orientam a análise.
- **Fonte** · Enunciado da avaliação e relatório, p. 1.

## 03. Objetivos (0 min 30 s)

- **Objetivo** · Enunciar as quatro ações do estudo.
- **Fala e indicadores** · Modelamos o processo, simulamos condições de demanda, localizamos as restrições e testamos o reforço de um segundo chapista.
- **Cuidado e resposta a perguntas** · Descreva o que foi avaliado no modelo.
- **Transição** · O modelo integra cinco papéis.
- **Fonte** · Enunciado da avaliação e relatório, p. 1.

## 04. Visão geral do BPMN (0 min 55 s)

- **Objetivo** · Orientar a leitura do fluxo integrado.
- **Fala e indicadores** · As cinco raias mostram o papel do cliente, da plataforma, do atendente, da cozinha e do entregador. Siga o caminho de cima para baixo e os três eventos finais que retornam ao cliente.
- **Cuidado e resposta a perguntas** · Use o slide integral para continuidade e os dois seguintes para ler os rótulos.
- **Transição** · Amplie primeiro o trecho de autorização.
- **Fonte** · BPMN revisado da etapa 02 e relatório, pp. 1 e 2.

## 05. Pedido e pagamento (0 min 55 s)

- **Objetivo** · Explicar o primeiro gateway e a autorização provisória.
- **Fala e indicadores** · O cliente escolhe, envia e a plataforma registra. A verificação tem duas saídas exclusivas. A autorização provisória permite encaminhar o pedido à lancheria. O pagamento inválido gera aviso e encerra o fluxo.
- **Cuidado e resposta a perguntas** · A autorização permite seguir para análise. O aceite autoriza confirmar e a recusa permite liberar.
- **Transição** · Com autorização, a próxima decisão é da lancheria.
- **Fonte** · BPMN revisado da etapa 02 e relatório, pp. 1 e 2.

## 06. Aceite, cozinha e entrega (1 min 10 s)

- **Objetivo** · Explicar a recusa e acompanhar o fluxo aceito.
- **Fala e indicadores** · A análise leva ao gateway de aceite. Mostre o fim de recusa e o ramo aceito, que aciona conferência, preparação, embalagem e retirada. A unidade de entrega conduz o pedido ao cliente, que recebe e encerra o processo.
- **Cuidado e resposta a perguntas** · Os recortes mantêm o desenho original. A continuidade completa está no slide 4.
- **Transição** · Com o fluxo descrito, parametrize os recursos no Bizagi.
- **Fonte** · BPMN revisado da etapa 02 e relatório, pp. 1 e 2.

## 07. Metodologia (1 min 00 s)

- **Objetivo** · Distinguir a configuração da amostra simulada.
- **Fala e indicadores** · Usamos o nível 3 do Bizagi 4.3.0.008, com 90 replicações computacionais, 30 por cenário, horizonte de 4 horas, semente 7 e limite de 200 instâncias.
- **Cuidado e resposta a perguntas** · Os parâmetros são estimados e o teto de 200 é diferente da quantidade iniciada.
- **Transição** · Veja o que muda entre os três cenários.
- **Fonte** · Configuração BPSim e relatório, seção 4.

## 08. Configuração dos cenários (0 min 55 s)

- **Objetivo** · Isolar as duas mudanças experimentais.
- **Fala e indicadores** · Normal e Pico têm a mesma equipe. O intervalo passa de 10 para 6 minutos. Entre Pico e Operação otimizada, muda apenas de um para dois chapistas. Pagamento autorizado é 95% e aceite condicional é 90%.
- **Cuidado e resposta a perguntas** · Os demais parâmetros são iguais. As probabilidades são de roteamento.
- **Transição** · Compare o volume iniciado e entregue.
- **Fonte** · Configuração BPSim e relatório, seção 4.

## 09. Demanda e entregas (1 min 05 s)

- **Objetivo** · Mostrar a queda de entregas com mais pedidos.
- **Fala e indicadores** · Os pedidos iniciados passam de 25 a 41, alta de 64%. O volume entregue cai de 17,73 a 14,50, baixa de 18,23% calculada com os dados sem arredondar. A operação otimizada entrega 30,50.
- **Cuidado e resposta a perguntas** · Compare apenas pedidos do mesmo horizonte de quatro horas. O gráfico usa 30 replicações por cenário.
- **Transição** · A capacidade nominal ajuda a explicar a queda.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 10. Capacidade teórica (1 min 15 s)

- **Objetivo** · Explicar o mecanismo da restrição da cozinha.
- **Fala e indicadores** · Cada pedido aceito ocupa 10,5 min de cozinha. Um chapista processa nominalmente 5,71 pedidos por hora. No pico, esperam-se 8,55 pedidos aceitos por hora. A razão é 149,63% de carga teórica. Dois chapistas oferecem capacidade nominal de 11,43 pedidos por hora.
- **Cuidado e resposta a perguntas** · Carga teórica pode superar 100%. Ocupação simulada mede o tempo efetivamente ocupado.
- **Transição** · Agora compare essa referência com a ocupação simulada e a fila.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 11. Gargalos e utilização (1 min 05 s)

- **Objetivo** · Relacionar fila, espera e ocupação.
- **Fala e indicadores** · O chapista teve 96,86% de ocupação no pico e 17,73 pedidos esperavam na cozinha ao final. Na operação otimizada, os entregadores chegaram a 78,16% de utilização conjunta, com espera registrada igual a zero.
- **Cuidado e resposta a perguntas** · A fila é medida no fim do turno. Maior utilização na entrega indica atenção, sem comprovar gargalo.
- **Transição** · O reforço ataca a restrição indicada pela fila.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 12. Proposta TO-BE (1 min 20 s)

- **Objetivo** · Demonstrar o efeito do segundo chapista.
- **Fala e indicadores** · Com 41 pedidos iniciados nos dois cenários, passamos de 14,50 para 30,50 entregas. São 16 a mais, aumento de 110,34%. O ciclo das concluídas caiu de 61,58 para 24,44 min e a espera no preparo caiu de 17,57 para zero.
- **Cuidado e resposta a perguntas** · Ciclo médio reúne os três desfechos. Viabilidade financeira requer avaliação de custos.
- **Transição** · O processo pode ser apoiado por uma arquitetura de sistemas.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 13. Implementação conceitual (0 min 55 s)

- **Objetivo** · Explicar como os componentes se comunicariam.
- **Fala e indicadores** · Interface, pagamentos, banco e painéis interagem por meio da API. O banco registra alterações de status e a hora de cada evento. Os painéis aplicam perfis e consultam os indicadores de fila e capacidade.
- **Cuidado e resposta a perguntas** · Uma arquitetura proposta não implica software desenvolvido ou implantado.
- **Transição** · O uso em campo exige avaliar as limitações.
- **Fonte** · Relatório, seção 7.

## 14. Limitações (0 min 55 s)

- **Objetivo** · Explicar a consequência prática de cada hipótese.
- **Fala e indicadores** · Chegadas fixas e durações estimadas simplificam a operação. Ignorar o retorno do entregador pode superestimar a disponibilidade logística. Parte dos pedidos permanece aberta após quatro horas e não há avaliação de custos.
- **Cuidado e resposta a perguntas** · Ciclo exclusivo da entrega, séries temporais de fila e independência permanecem indisponíveis ou sem confirmação.
- **Transição** · Retome o que é possível concluir dentro dessas condições.
- **Fonte** · Relatório, seção 8.

## 15. Conclusão (0 min 45 s)

- **Objetivo** · Responder à questão e indicar a validação necessária.
- **Fala e indicadores** · O pico com a mesma equipe agravou a fila. Um segundo chapista elevou as entregas em 110,34% e reduziu em 60,31% o ciclo dos casos concluídos. Antes da adoção, é preciso validar o modelo em campo, estimar custos e acompanhar a entrega.
- **Cuidado e resposta a perguntas** · Restrinja a conclusão ao experimento e às premissas estudadas.
- **Transição** · Encerre a exposição principal e use os apoios para perguntas.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 16. Resultados consolidados (0 min 40 s, apoio)

- **Objetivo** · Responder sobre um indicador específico.
- **Fala e indicadores** · Use a tabela para localizar o indicador solicitado. Concluídos incluem os três finais. Aguardando na cozinha é uma parte dos casos em andamento.
- **Cuidado e resposta a perguntas** · As médias são calculadas sobre 30 replicações de cada cenário.
- **Transição** · Consulte as durações se a pergunta for de capacidade.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 17. Tempos das tarefas (0 min 40 s, apoio)

- **Objetivo** · Explicar as premissas de tempo e de roteamento.
- **Fala e indicadores** · Cada tarefa vinculada ocupa uma unidade do respectivo recurso. Tempos automáticos de zero são uma abstração. A entrega de 12 min reúne retirada, deslocamento e repasse, sem retorno.
- **Cuidado e resposta a perguntas** · O tempo nominal não incorpora espera.
- **Transição** · Apresente a relação entre tempo e capacidade.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 18. Cálculo teórico (0 min 50 s, apoio)

- **Objetivo** · Reproduzir carga e capacidade em voz alta.
- **Fala e indicadores** · Multiplique a taxa de chegadas pela probabilidade de seguir à cozinha para obter a demanda horária aceita. Divida 60 por 10,5 e multiplique pela quantidade de chapistas. A razão entre demanda aceita e capacidade nominal é a carga.
- **Cuidado e resposta a perguntas** · Use 6 ou 10 chegadas por hora no cálculo e trate as chegadas nos limites separadamente.
- **Transição** · A exportação nativa fornece os resultados observados na simulação.
- **Fonte** · Exportação nativa e relatório, pp. 4 a 8.

## 19. Resultado no XLSX (0 min 30 s, apoio)

- **Objetivo** · Rastrear os dados do processo por replicação.
- **Fala e indicadores** · A imagem mostra o Excel com a exportação nativa aberta. É uma amostra da guia do processo e das primeiras linhas da operação normal.
- **Cuidado e resposta a perguntas** · A captura é do Excel. A exportação foi produzida pelo Bizagi.
- **Transição** · Mostre os resultados de recurso, se necessário.
- **Fonte** · Evidência e exportação nativa da etapa 03.

## 20. Uso de recursos e espera (0 min 40 s, apoio)

- **Objetivo** · Mostrar duas evidências complementares.
- **Fala e indicadores** · A tela do Bizagi mostra utilização da operação normal por replicação. À direita há uma leitura do XLSX para o preparo na replicação 30 do Pico. Esses números são uma observação da rodada, diferente das médias de 30.
- **Cuidado e resposta a perguntas** · A espera máxima do exemplo é da replicação 30. O valor máximo das 30 replicações pode ser diferente.
- **Transição** · Consulte referências e informe a origem do arquivo.
- **Fonte** · Evidência e exportação nativa da etapa 03.

## 21. Referências (0 min 20 s, apoio)

- **Objetivo** · Referenciar a base do trabalho.
- **Fala e indicadores** · As fontes incluem o enunciado, Bizagi, OMG e a rodada definitiva, documentada no relatório acadêmico.
- **Cuidado e resposta a perguntas** · Os resultados da apresentação vêm da exportação definitiva.
- **Transição** · Encerrar a consulta.
- **Fonte** · Evidência e exportação nativa da etapa 03.
