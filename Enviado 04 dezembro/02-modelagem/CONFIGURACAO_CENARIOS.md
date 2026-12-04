# Configuração dos cenários acadêmicos

Os três cenários foram configurados no **Bizagi Modeler 4.3.0.008**, no nível **3 — Análise de Recursos**. A duplicação ocorreu depois da revisão da base. Os tempos, tipos de tarefa, alocações por atividade, regras de roteamento e encerramento são comuns.

| Parâmetro | Original | Operação normal (AS-IS) | Horário de pico | Operação otimizada |
|---|---:|---:|---:|---:|
| Horizonte | 4 h | 4 h | 4 h | 4 h |
| Intervalo fixo | 10 min | 10 min | **6 min** | 6 min |
| Máximo de instâncias | 200 | 200 | 200 | 200 |
| Atendentes | 1 | 1 | 1 | 1 |
| Chapistas | 1 | 1 | 1 | **2** |
| Entregadores | 2 no modelo, 1 na descrição | 2 | 2 | 2 |
| Pagamento autorizado/negado | 95%/5% | 95%/5% | 95%/5% | 95%/5% |
| Aceite/recusa entre autorizados | 90%/10% | 90%/10% | 90%/10% | 90%/10% |
| Replicações | Campo 0, sem valor explícito no BPM | 30 | 30 | 30 |
| Semente | Campo 0, sem valor explícito no BPM | 7 | 7 | 7 |
| Unidade / moeda | min / BRL | min / BRL | min / BRL | min / BRL |

- **Normal → Pico** altera exclusivamente o intervalo entre chegadas, para medir o efeito de demanda com a mesma capacidade. Em termos nominais, 10 min correspondem a 6 chegadas/h e 6 min a 10 chegadas/h.
- **Pico → Otimizada** altera exclusivamente a disponibilidade de chapistas, para testar capacidade sob a mesma demanda elevada. A necessidade por tarefa continua uma unidade, permitindo concorrência entre pedidos quando há capacidade.
- A regra do corte comum é encerrar a simulação após 240 min. Com chegadas em zero e no instante final, a contagem teórica é 25/41/41 por cenário. Se o instante final for excluído, a contagem passa a 24/40/40. O teto de 200 é um limite Máximo de chegadas, acima desses volumes. A contagem exibida pelo motor nos testes está em [Validação final](VALIDACAO_FINAL.md).

## Conferência e restauração pela interface

1. Abrir o BPM revisado e clicar em **Visualização da simulação**. A seta do botão **Análise de variações hipotéticas** abre o menu de cenários. Em **Gerenciar cenários**, conferir nome, duração, replicações e semente.
2. Para conferir o intervalo, ativar o cenário e entrar no **nível 2 — Análise de tempo**. Selecionar o evento **Iniciar pedido** e clicar no ícone de controle. Conferir o intervalo e o limite máximo, confirmar e retornar ao nível 3.
3. No **nível 3**, abrir **Recursos → Disponibilidade**. Conferir 1 Atendente, 1/1/2 Chapistas e 2 Entregadores. Conferir as probabilidades pelas opções de configuração de cada gateway no **nível 1 — Processo de validação** e restaurar o nível 3.
4. Caso seja necessário restaurar um cenário, usar **Novo → Duplicar cenário selecionado** pela ordem Base → Pico → Otimizada. Aplicar somente as mudanças da tabela. Salvar, fechar e reabrir. O botão principal da análise hipotética abre a seleção para rodar os cenários.

[Propriedades da base](evidencias/03-base-4h-30-replicacoes.jpg) · [Chegadas do pico](evidencias/04-pico-chegadas-6-min.jpg) · [Três cenários](evidencias/05-tres-cenarios-30-replicacoes.jpg) · [Recursos da operação otimizada](evidencias/06-otimizada-dois-chapistas.jpg)
