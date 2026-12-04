# Limitações

| Limitação | Consequência |
|---|---|
| Tempos de tarefa e intervalos de chegada constantes | A operação real pode produzir concentração de chegadas, durações e filas diferentes |
| Probabilidades estimadas e ausência de medições, entrevistas documentadas e validação da representatividade | Os resultados são condicionais às premissas acadêmicas |
| Entregador volta a ficar disponível após repasse ao cliente | O modelo pode subestimar a ocupação em ciclos que exigem retorno à lancheria |
| Custos ausentes | A análise sustenta comparações operacionais. Uma conclusão econômica requer dados de custos |
| Corte de 240 min e sistema inicialmente vazio | Pedidos recentes ficam abertos. As médias de concluídas sofrem influência do corte e do mix de desfechos |
| Semente 7 e dependência estatística não estabelecida | As comparações são descritivas, sem testes de significância, intervalos de confiança ou alegação de pareamento |
| XLSX nativo com utilização arredondada | As médias de utilização foram calculadas sobre percentuais com duas casas no relatório |
| Sem identificação por pedido e sem série completa de fila temporal | Ciclo exclusivo dos entregues e fila média/máxima temporal por atividade não foram recuperados nas 90. O XML preexistente permite examinar três registros. A fila ao corte foi derivada para todas as repetições |
| Persistência interna parcial | Há três resultados correspondentes à réplica 30, com empate na Otimizada. O XML carece de marcador da réplica ou da ação que o gravou |
| Grade nativa de processo demorada | A extração ocorreu pelo XLSX da sessão. As capturas de UI cobrem progresso, parâmetros, recursos e exportação. Lacunas específicas constam do índice |

A ausência de fila positiva na Otimizada está condicionada às duas unidades de entrega disponíveis sem tempo de retorno. A pressão logística pode mudar com deslocamentos variáveis, bairros distantes, retorno obrigatório ou entrega agrupada. [Dicionário](DICIONARIO_INDICADORES.md) · [Índice de evidências](INDICE_EVIDENCIAS.md)
